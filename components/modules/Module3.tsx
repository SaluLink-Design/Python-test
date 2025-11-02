'use client'

import { useState, useEffect } from 'react'
import { CaseData } from '@/app/page'

interface Module3Props {
  caseData: CaseData
  updateCaseData: (updates: Partial<CaseData>) => void
  onNext: () => void
  onBack: () => void
}

interface IcdCode {
  code: string
  description: string
}

export default function Module3({ caseData, updateCaseData, onNext, onBack }: Module3Props) {
  const [icdCodes, setIcdCodes] = useState<IcdCode[]>([])
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (caseData.confirmedCondition) {
      fetchIcdCodes()
    }
  }, [caseData.confirmedCondition])

  const fetchIcdCodes = async () => {
    if (!caseData.confirmedCondition) return

    setLoading(true)
    try {
      const response = await fetch('/api/icd-codes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ condition: caseData.confirmedCondition }),
      })

      if (!response.ok) {
        throw new Error('Failed to fetch ICD codes')
      }

      const data = await response.json()
      setIcdCodes(data.icdCodes || [])

      // Preselect already selected codes
      if (caseData.selectedIcdCodes.length > 0) {
        const existingCodes = new Set(caseData.selectedIcdCodes.map(c => c.code))
        setSelectedCodes(existingCodes)
      }
    } catch (error) {
      console.error('Error fetching ICD codes:', error)
      alert('Failed to fetch ICD codes. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleCode = (code: string) => {
    const newSelected = new Set(selectedCodes)
    if (newSelected.has(code)) {
      newSelected.delete(code)
    } else {
      newSelected.add(code)
    }
    setSelectedCodes(newSelected)
  }

  const handleConfirm = () => {
    if (selectedCodes.size === 0) {
      alert('Please select at least one ICD code')
      return
    }

    const selectedIcdCodes = icdCodes
      .filter(icd => selectedCodes.has(icd.code))
      .map(icd => ({ code: icd.code, description: icd.description }))

    updateCaseData({ selectedIcdCodes })
    onNext()
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-medium mb-2">Module 3: ICD-10 Code Selection</h1>
        <p className="text-gray-600">Select the appropriate ICD-10 code(s) for: <strong>{caseData.confirmedCondition}</strong></p>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg p-6 shadow-sm text-center">
          <p className="text-gray-500">Loading ICD codes...</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
            <h2 className="text-xl font-medium mb-4">Available ICD-10 Codes:</h2>
            {icdCodes.length === 0 ? (
              <p className="text-gray-500">No ICD codes found for this condition.</p>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {icdCodes.map((icd) => (
                  <label
                    key={icd.code}
                    className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedCodes.has(icd.code)
                        ? 'border-[#1C1C1C] bg-[#F7F9FB]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCodes.has(icd.code)}
                      onChange={() => toggleCode(icd.code)}
                      className="mt-1 mr-3 w-5 h-5"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-lg">{icd.code}</div>
                      <div className="text-gray-600 text-sm mt-1">{icd.description}</div>
                    </div>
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
              disabled={selectedCodes.size === 0}
              className="bg-[#1C1C1C] text-white px-8 py-3 rounded-[12px] text-lg font-normal hover:bg-[#1C1C1C]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm ICD Codes ({selectedCodes.size} selected)
            </button>
          </div>
        </>
      )}
    </div>
  )
}

