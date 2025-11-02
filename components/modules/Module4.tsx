'use client'

import { useState, useEffect } from 'react'
import { CaseData } from '@/app/page'

interface Module4Props {
  caseData: CaseData
  updateCaseData: (updates: Partial<CaseData>) => void
  onNext: () => void
  onBack: () => void
}

interface TreatmentProtocol {
  description: string
  code: string
  numCovered: string
}

export default function Module4({ caseData, updateCaseData, onNext, onBack }: Module4Props) {
  const [diagnosticTests, setDiagnosticTests] = useState<TreatmentProtocol[]>([])
  const [managementTests, setManagementTests] = useState<TreatmentProtocol[]>([])
  const [selectedDiagnostic, setSelectedDiagnostic] = useState<Set<number>>(new Set())
  const [selectedManagement, setSelectedManagement] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (caseData.confirmedCondition) {
      fetchTreatmentProtocols()
    }
  }, [caseData.confirmedCondition])

  const fetchTreatmentProtocols = async () => {
    if (!caseData.confirmedCondition) return

    setLoading(true)
    try {
      const response = await fetch('/api/treatment-protocols', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ condition: caseData.confirmedCondition }),
      })

      if (!response.ok) {
        throw new Error('Failed to fetch treatment protocols')
      }

      const data = await response.json()
      setDiagnosticTests(data.diagnostic || [])
      setManagementTests(data.management || [])

      // Preselect already selected tests
      if (caseData.diagnosticTests.length > 0) {
        const existing = new Set(
          caseData.diagnosticTests
            .map((test, idx) => {
              const found = data.diagnostic.findIndex((d: TreatmentProtocol) => d.description === test.description && d.code === test.code)
              return found >= 0 ? found : null
            })
            .filter((idx): idx is number => idx !== null)
        )
        setSelectedDiagnostic(existing)
      }

      if (caseData.managementTests.length > 0) {
        const existing = new Set(
          caseData.managementTests
            .map((test, idx) => {
              const found = data.management.findIndex((m: TreatmentProtocol) => m.description === test.description && m.code === test.code)
              return found >= 0 ? found : null
            })
            .filter((idx): idx is number => idx !== null)
        )
        setSelectedManagement(existing)
      }
    } catch (error) {
      console.error('Error fetching treatment protocols:', error)
      alert('Failed to fetch treatment protocols. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleDiagnostic = (index: number) => {
    const newSelected = new Set(selectedDiagnostic)
    if (newSelected.has(index)) {
      newSelected.delete(index)
    } else {
      newSelected.add(index)
    }
    setSelectedDiagnostic(newSelected)
  }

  const toggleManagement = (index: number) => {
    const newSelected = new Set(selectedManagement)
    if (newSelected.has(index)) {
      newSelected.delete(index)
    } else {
      newSelected.add(index)
    }
    setSelectedManagement(newSelected)
  }

  const handleConfirm = () => {
    const selectedDiag = diagnosticTests
      .filter((_, idx) => selectedDiagnostic.has(idx))
      .map(test => ({ ...test, selected: true }))
    
    const selectedMgmt = managementTests
      .filter((_, idx) => selectedManagement.has(idx))
      .map(test => ({ ...test, selected: true }))

    updateCaseData({
      diagnosticTests: selectedDiag,
      managementTests: selectedMgmt,
    })
    onNext()
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-medium mb-2">Module 4: Treatment Protocol Generation</h1>
        <p className="text-gray-600">Select diagnostic and management tests for: <strong>{caseData.confirmedCondition}</strong></p>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg p-6 shadow-sm text-center">
          <p className="text-gray-500">Loading treatment protocols...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Diagnostic Basket */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-medium mb-4">Diagnostic Basket</h2>
              {diagnosticTests.length === 0 ? (
                <p className="text-gray-500 text-sm">No diagnostic tests available.</p>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {diagnosticTests.map((test, index) => (
                    <label
                      key={index}
                      className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedDiagnostic.has(index)
                          ? 'border-[#1C1C1C] bg-[#F7F9FB]'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedDiagnostic.has(index)}
                        onChange={() => toggleDiagnostic(index)}
                        className="mt-1 mr-3 w-5 h-5"
                      />
                      <div className="flex-1">
                        <div className="font-medium">{test.description || 'N/A'}</div>
                        <div className="text-sm text-gray-600 mt-1">Code: {test.code || 'N/A'}</div>
                        <div className="text-sm text-gray-600">Covered: {test.numCovered || 'N/A'}</div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Ongoing Management Basket */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-medium mb-4">Ongoing Management Basket</h2>
              {managementTests.length === 0 ? (
                <p className="text-gray-500 text-sm">No management tests available.</p>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {managementTests.map((test, index) => (
                    <label
                      key={index}
                      className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedManagement.has(index)
                          ? 'border-[#1C1C1C] bg-[#F7F9FB]'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedManagement.has(index)}
                        onChange={() => toggleManagement(index)}
                        className="mt-1 mr-3 w-5 h-5"
                      />
                      <div className="flex-1">
                        <div className="font-medium">{test.description || 'N/A'}</div>
                        <div className="text-sm text-gray-600 mt-1">Code: {test.code || 'N/A'}</div>
                        <div className="text-sm text-gray-600">Covered: {test.numCovered || 'N/A'}</div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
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
              className="bg-[#1C1C1C] text-white px-8 py-3 rounded-[12px] text-lg font-normal hover:bg-[#1C1C1C]/90 transition-colors"
            >
              Confirm Tests ({selectedDiagnostic.size + selectedManagement.size} selected)
            </button>
          </div>
        </>
      )}
    </div>
  )
}

