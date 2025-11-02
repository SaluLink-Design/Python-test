'use client'

import { useState } from 'react'
import { CaseData } from '@/app/page'

interface Module5Props {
  caseData: CaseData
  updateCaseData: (updates: Partial<CaseData>) => void
  onNext: () => void
  onBack: () => void
}

export default function Module5({ caseData, updateCaseData, onNext, onBack }: Module5Props) {
  const [documentation, setDocumentation] = useState<Record<string, { notes: string; images: File[] }>>(
    caseData.treatmentDocumentation || {}
  )

  const allTests = [
    ...caseData.diagnosticTests.filter(t => t.selected),
    ...caseData.managementTests.filter(t => t.selected),
  ]

  const updateTestDocumentation = (testKey: string, field: 'notes' | 'images', value: string | File[]) => {
    setDocumentation(prev => ({
      ...prev,
      [testKey]: {
        ...prev[testKey],
        [field]: value,
      },
    }))
  }

  const handleImageUpload = (testKey: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    const existing = documentation[testKey]?.images || []
    updateTestDocumentation(testKey, 'images', [...existing, ...files])
  }

  const removeImage = (testKey: string, index: number) => {
    const images = documentation[testKey]?.images || []
    updateTestDocumentation(testKey, 'images', images.filter((_, i) => i !== index))
  }

  const handleConfirm = () => {
    updateCaseData({ treatmentDocumentation: documentation })
    onNext()
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-medium mb-2">Module 5: Treatment Documentation</h1>
        <p className="text-gray-600">Document outcomes for each selected test.</p>
      </div>

      {allTests.length === 0 ? (
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-gray-500">No tests selected. Please go back and select tests.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {allTests.map((test, index) => {
            const testKey = `${test.description}-${test.code}-${index}`
            const testDoc = documentation[testKey] || { notes: '', images: [] }

            return (
              <div key={testKey} className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-medium mb-4">
                  {test.description || 'N/A'} (Code: {test.code || 'N/A'})
                </h3>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Notes:</label>
                  <textarea
                    value={testDoc.notes}
                    onChange={(e) => updateTestDocumentation(testKey, 'notes', e.target.value)}
                    placeholder="Enter test results or notes..."
                    className="w-full h-24 p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1C1C1C] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Upload Images:</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleImageUpload(testKey, e)}
                    className="mb-3"
                  />
                  {testDoc.images && testDoc.images.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {testDoc.images.map((file, imgIndex) => (
                        <div key={imgIndex} className="relative">
                          <div className="w-20 h-20 bg-gray-100 rounded border border-gray-200 flex items-center justify-center text-xs text-gray-500">
                            {file.name}
                          </div>
                          <button
                            onClick={() => removeImage(testKey, imgIndex)}
                            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex justify-between mt-6">
        <button
          onClick={onBack}
          className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleConfirm}
          className="bg-[#1C1C1C] text-white px-8 py-3 rounded-[12px] text-lg font-normal hover:bg-[#1C1C1C]/90 transition-colors"
        >
          Continue to Medication Selection
        </button>
      </div>
    </div>
  )
}

