'use client'

import { useState } from 'react'
import { CaseData } from '@/app/page'

interface Module2Props {
  caseData: CaseData
  updateCaseData: (updates: Partial<CaseData>) => void
  onNext: () => void
  onBack: () => void
}

export default function Module2({ caseData, updateCaseData, onNext, onBack }: Module2Props) {
  const [selectedCondition, setSelectedCondition] = useState<string | null>(caseData.confirmedCondition || null)

  const handleConfirm = () => {
    if (!selectedCondition) {
      alert('Please select a condition to confirm')
      return
    }

    updateCaseData({ confirmedCondition: selectedCondition })
    onNext()
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-medium mb-2">Module 2: Condition Confirmation</h1>
        <p className="text-gray-600">Please confirm the chronic condition identified from the clinical note.</p>
      </div>

      <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
        <h2 className="text-xl font-medium mb-4">Identified Conditions:</h2>
        {caseData.identifiedConditions.length === 0 ? (
          <p className="text-gray-500">No conditions were identified. Please go back and analyze the note again.</p>
        ) : (
          <div className="space-y-3">
            {caseData.identifiedConditions.map((condition) => (
              <label
                key={condition}
                className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedCondition === condition
                    ? 'border-[#1C1C1C] bg-[#F7F9FB]'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="condition"
                  value={condition}
                  checked={selectedCondition === condition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                  className="mr-3 w-5 h-5"
                />
                <span className="text-lg">{condition}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleConfirm}
          disabled={!selectedCondition}
          className="bg-[#1C1C1C] text-white px-8 py-3 rounded-[12px] text-lg font-normal hover:bg-[#1C1C1C]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Confirm Condition
        </button>
      </div>
    </div>
  )
}

