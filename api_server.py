#!/usr/bin/env python3
"""
SaluLink Chronic Treatment App - Python Backend API
Implements Authi 1.0 logic for clinical note analysis
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import re
import os
from transformers import AutoTokenizer, AutoModelForMaskedLM
import torch

app = Flask(__name__)
CORS(app)

# Global variables for models and data
tokenizer = None
model = None
conditions_df = None
medicine_df = None
treatments_df = None
target_conditions = ['Cardiac Failure', 'Hypertension', 'Diabetes insipidus', 'Diabetes mellitus type 1', 'Diabetes mellitus type 2']

def load_models():
    """Load ClinicalBERT model and tokenizer"""
    global tokenizer, model
    try:
        model_name = "emilyalsentzer/Bio_ClinicalBERT"
        print(f"Loading {model_name}...")
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForMaskedLM.from_pretrained(model_name)
        model.eval()
        print("Model loaded successfully")
    except Exception as e:
        print(f"Error loading model: {e}")
        print("Note: Model loading may require internet connection and significant time on first run")

def load_data():
    """Load CSV data files"""
    global conditions_df, medicine_df, treatments_df
    try:
        base_path = os.path.dirname(os.path.abspath(__file__))
        conditions_df = pd.read_csv(f'{base_path}/Cardiovascular and Endocrine Conditions.csv')
        medicine_df = pd.read_csv(f'{base_path}/Cardiovascular and Endocrine Medicine.csv')
        treatments_df = pd.read_csv(f'{base_path}/Cardiovascular and Endocrine Treatments.csv')
        print("Data files loaded successfully")
    except Exception as e:
        print(f"Error loading data files: {e}")

def extract_conditions(clinical_note_text):
    """
    Identifies target medical conditions within a clinical note.
    """
    identified_conditions = set()

    if tokenizer and model:
        try:
            inputs = tokenizer(clinical_note_text, return_tensors="pt", truncation=True, max_length=512)
            with torch.no_grad():
                _ = model(**inputs)
        except Exception as e:
            print(f"Model processing error: {e}")

    # Direct text matching
    note_lower = clinical_note_text.lower()
    for condition in target_conditions:
        condition_lower = condition.lower()
        if re.search(r'\b' + re.escape(condition_lower) + r'\b', note_lower):
            identified_conditions.add(condition)

    return list(identified_conditions)

def get_icd_codes(condition_name):
    """Retrieves ICD codes and descriptions for a given medical condition."""
    if conditions_df is None:
        return []
    
    filtered_conditions = conditions_df[
        conditions_df['CHRONIC CONDITIONS'].str.contains(condition_name, case=False, na=False)
    ]
    
    icd_info = []
    if not filtered_conditions.empty:
        for index, row in filtered_conditions.iterrows():
            icd_info.append({
                'code': row['ICD-C0DE'],
                'description': row['ICD-CODE DESCRIPTION']
            })
    return icd_info

def get_treatment_protocols(condition_name):
    """Retrieves diagnostic and ongoing management protocols for a condition."""
    if treatments_df is None:
        return {'diagnostic': [], 'management': []}
    
    filtered_protocols = treatments_df[
        treatments_df['CONDITION'].str.contains(condition_name, case=False, na=False)
    ]
    
    diagnostic = []
    management = []
    
    if not filtered_protocols.empty:
        for index, row in filtered_protocols.iterrows():
            # Skip header rows
            if pd.isna(row.get('DIAGNOSTIC BASKET', None)) or str(row.get('DIAGNOSTIC BASKET', '')).startswith('PROCEDURE'):
                continue
            
            diag_desc = row.get('DIAGNOSTIC BASKET', '')
            diag_code = row.get('DIAGNOSTIC BASKET.1', '')
            diag_num = row.get('DIAGNOSTIC BASKET.2', '')
            
            mgmt_desc = row.get('ONGOING MANAGEMENT BASKET', '')
            mgmt_code = row.get('ONGOING MANAGEMENT BASKET.1', '')
            mgmt_num = row.get('ONGOING MANAGEMENT BASKET.2', '')
            
            if pd.notna(diag_desc) and str(diag_desc).strip():
                diagnostic.append({
                    'description': str(diag_desc).strip(),
                    'code': str(diag_code).strip() if pd.notna(diag_code) else '',
                    'numCovered': str(diag_num).strip() if pd.notna(diag_num) else ''
                })
            
            if pd.notna(mgmt_desc) and str(mgmt_desc).strip():
                management.append({
                    'description': str(mgmt_desc).strip(),
                    'code': str(mgmt_code).strip() if pd.notna(mgmt_code) else '',
                    'numCovered': str(mgmt_num).strip() if pd.notna(mgmt_num) else ''
                })
    
    return {'diagnostic': diagnostic, 'management': management}

def get_medication_info(condition_name):
    """Retrieves medication details for a given medical condition."""
    if medicine_df is None:
        return []
    
    # Clean column names
    medicine_df.columns = medicine_df.columns.str.strip()
    
    condition_column = medicine_df.columns[0]
    filtered_medication = medicine_df[
        medicine_df[condition_column].astype(str).str.contains(condition_name, case=False, na=False)
    ]
    
    medication_info = []
    if not filtered_medication.empty:
        for index, row in filtered_medication.iterrows():
            med_data = {
                'medicineClass': str(row.get('MEDICINE CLASS', '')).strip() if pd.notna(row.get('MEDICINE CLASS', None)) else '',
                'activeIngredient': str(row.get('ACTIVE INGREDIENT', '')).strip() if pd.notna(row.get('ACTIVE INGREDIENT', None)) else '',
                'name': str(row.get('MEDICINE NAME AND STRENGTH', '')).strip() if pd.notna(row.get('MEDICINE NAME AND STRENGTH', None)) else '',
                'cdaCore': str(row.get('CDA FOR CORE, PRIORITY AND SAVER PLANS', '')).strip() if pd.notna(row.get('CDA FOR CORE, PRIORITY AND SAVER PLANS', None)) else '',
                'cdaExecutive': str(row.get('CDA FOR EXECUTIVE AND COMPREHENSIVE PLANS', '')).strip() if pd.notna(row.get('CDA FOR EXECUTIVE AND COMPREHENSIVE PLANS', None)) else '',
                'plansExcluded': ''
            }
            
            # Check for exclusion notes in the name field
            if 'not available' in med_data['name'].lower() or 'keycare' in med_data['name'].lower():
                med_data['plansExcluded'] = 'KeyCare plans'
            
            medication_info.append(med_data)
    
    return medication_info

@app.route('/api/analyze', methods=['POST'])
def analyze_note():
    """Analyze clinical note and extract conditions"""
    try:
        data = request.get_json()
        clinical_note = data.get('clinicalNote', '')
        
        if not clinical_note:
            return jsonify({'error': 'Clinical note is required', 'conditions': []}), 400
        
        conditions = extract_conditions(clinical_note)
        return jsonify({'conditions': conditions})
    except Exception as e:
        print(f"Error in analyze_note: {e}")
        return jsonify({'error': str(e), 'conditions': []}), 500

@app.route('/api/icd-codes', methods=['POST'])
def get_icd():
    """Get ICD codes for a condition"""
    try:
        data = request.get_json()
        condition = data.get('condition', '')
        
        if not condition:
            return jsonify({'error': 'Condition is required', 'icdCodes': []}), 400
        
        icd_codes = get_icd_codes(condition)
        return jsonify({'icdCodes': icd_codes})
    except Exception as e:
        print(f"Error in get_icd: {e}")
        return jsonify({'error': str(e), 'icdCodes': []}), 500

@app.route('/api/treatment-protocols', methods=['POST'])
def get_protocols():
    """Get treatment protocols for a condition"""
    try:
        data = request.get_json()
        condition = data.get('condition', '')
        
        if not condition:
            return jsonify({'error': 'Condition is required', 'diagnostic': [], 'management': []}), 400
        
        protocols = get_treatment_protocols(condition)
        return jsonify(protocols)
    except Exception as e:
        print(f"Error in get_protocols: {e}")
        return jsonify({'error': str(e), 'diagnostic': [], 'management': []}), 500

@app.route('/api/medications', methods=['POST'])
def get_medications():
    """Get medications for a condition"""
    try:
        data = request.get_json()
        condition = data.get('condition', '')
        
        if not condition:
            return jsonify({'error': 'Condition is required', 'medications': []}), 400
        
        medications = get_medication_info(condition)
        return jsonify({'medications': medications})
    except Exception as e:
        print(f"Error in get_medications: {e}")
        return jsonify({'error': str(e), 'medications': []}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': tokenizer is not None and model is not None,
        'data_loaded': conditions_df is not None and medicine_df is not None and treatments_df is not None
    })

if __name__ == '__main__':
    print("Initializing SaluLink API Server...")
    load_data()
    try:
        load_models()
    except Exception as e:
        print(f"Warning: Could not load ClinicalBERT model: {e}")
        print("The server will run with text matching only")
    
    print("Starting server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)

