'use client'

import { useState } from 'react'
import { CaseData } from '@/app/page'

interface Module7Props {
  caseData: CaseData
  updateCaseData: (updates: Partial<CaseData>) => void
  onBack: () => void
}

export default function Module7({ caseData, updateCaseData, onBack }: Module7Props) {
  const [registrationNote, setRegistrationNote] = useState(caseData.registrationNote)
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const finalData = {
        ...caseData,
        registrationNote,
      }

      updateCaseData({ registrationNote })

      const response = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalData),
      })

      if (!response.ok) {
        throw new Error('Failed to generate PDF')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `salulink-claim-${Date.now()}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      alert('PDF exported successfully!')
    } catch (error) {
      console.error('Error exporting PDF:', error)
      alert('Failed to export PDF. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleSave = () => {
    updateCaseData({ registrationNote })
    alert('Case saved successfully!')
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-medium mb-2">Module 7: Patient Registration and Claim Export</h1>
        <p className="text-gray-600">Finalize the case and generate the claim PDF.</p>
      </div>

      <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
        <h2 className="text-xl font-medium mb-4">Case Summary</h2>
        <div className="space-y-3 text-sm">
          <div>
            <strong>Condition:</strong> {caseData.confirmedCondition || 'N/A'}
          </div>
          <div>
            <strong>ICD Codes:</strong> {caseData.selectedIcdCodes.length} selected
          </div>
          <div>
            <strong>Diagnostic Tests:</strong> {caseData.diagnosticTests.filter(t => t.selected).length} selected
          </div>
          <div>
            <strong>Management Tests:</strong> {caseData.managementTests.filter(t => t.selected).length} selected
          </div>
          <div>
            <strong>Medications:</strong> {caseData.selectedMedications.length} selected
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
        <h2 className="text-xl font-medium mb-4">Patient Registration Note</h2>
        <label className="block text-sm font-medium mb-2">
          Write the registration note for chronic medication:
        </label>
        <textarea
          value={registrationNote}
          onChange={(e) => setRegistrationNote(e.target.value)}
          placeholder="Enter registration note for chronic medication..."
          className="w-full h-32 p-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1C1C1C] resize-none"
        />
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <div className="flex gap-4">
          <button
            onClick={handleSave}
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Save Case
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="bg-[#1C1C1C] text-white px-8 py-3 rounded-[12px] text-lg font-normal hover:bg-[#1C1C1C]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? 'Exporting...' : 'Export to PDF'}
          </button>
        </div>
      </div>
    </div>
  )
}

