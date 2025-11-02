# SaluLink Chronic Treatment App

A medical assistant system designed to automate clinical, coding, and compliance workflows for managing chronic disease patients within South African medical scheme frameworks.

## Overview

The SaluLink Chronic Treatment App integrates ClinicalBERT, Authi 1.0, and structured datasets to help doctors:

- Identify diagnoses from clinical notes
- Apply ICD-10 codes
- Ensure PMB compliance
- Select approved treatments and medications
- Generate complete claim documentation

## Tech Stack

### Frontend

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **jsPDF** - PDF generation

### Backend

- **Flask** - Python web framework
- **ClinicalBERT** - Medical NLP model
- **Pandas** - Data processing
- **PyTorch** - Deep learning framework

## Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- pip

## Installation

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

## Running the Application

### 1. Start the Python Backend API

In one terminal:

```bash
python api_server.py
```

The API will run on `http://localhost:5000`

**Note:** On first run, the ClinicalBERT model will be downloaded automatically. This may take several minutes and requires an internet connection.

### 2. Start the Next.js Frontend

In another terminal:

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Application Modules

The app consists of 7 sequential modules:

1. **Clinical Note Input and Analysis** - Uses ClinicalBERT to extract potential chronic conditions
2. **Condition Confirmation** - Doctor confirms the identified condition
3. **ICD-10 Code Selection** - Select appropriate ICD-10 codes
4. **Treatment Protocol Generation** - Select diagnostic and management tests
5. **Treatment Documentation** - Document test results with notes and images
6. **Medication Selection** - Select approved medications filtered by plan
7. **Patient Registration and Claim Export** - Generate final PDF claim document

## Data Files

The application uses three CSV files:

- `Cardiovascular and Endocrine Conditions.csv` - ICD-10 code mappings
- `Cardiovascular and Endocrine Treatments.csv` - Treatment protocols
- `Cardiovascular and Endocrine Medicine.csv` - Medication data

## API Endpoints

### Python Backend (`http://localhost:5000`)

- `POST /api/analyze` - Analyze clinical note and extract conditions
- `POST /api/icd-codes` - Get ICD codes for a condition
- `POST /api/treatment-protocols` - Get treatment protocols
- `POST /api/medications` - Get medications for a condition
- `GET /health` - Health check

### Next.js Frontend (`http://localhost:3000`)

- `POST /api/analyze` - Proxy to Python backend
- `POST /api/icd-codes` - Proxy to Python backend
- `POST /api/treatment-protocols` - Proxy to Python backend
- `POST /api/medications` - Proxy to Python backend
- `POST /api/export-pdf` - Generate PDF claim document

## Environment Variables

Create a `.env.local` file in the root directory:

```env
PYTHON_API_URL=http://localhost:5000
```

## Supported Conditions

- Cardiac Failure
- Hypertension
- Diabetes Insipidus
- Diabetes Mellitus Type 1
- Diabetes Mellitus Type 2

## Features

- Automated condition extraction using ClinicalBERT
- ICD-10 code mapping
- Treatment protocol selection (Diagnostic & Management baskets)
- Plan-specific medication filtering
- Complete claim PDF generation
- Case management and saving

## Development

### Frontend Development

```bash
npm run dev
```

### Backend Development

```bash
python api_server.py
```

### Building for Production

```bash
npm run build
npm start
```

## Troubleshooting

1. **Model Loading Issues**: Ensure you have a stable internet connection for the first run. The ClinicalBERT model is large (~400MB).

2. **CSV File Errors**: Ensure all three CSV files are in the project root directory.

3. **Port Conflicts**: If port 5000 or 3000 are in use, modify the ports in `api_server.py` and `package.json`.

4. **CORS Errors**: The Flask app includes CORS headers. If issues persist, check your browser console.

## License

Proprietary - SaluLink Design

## Support

For issues or questions, please contact the development team.
