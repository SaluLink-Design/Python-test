'use client'

import { useState, useEffect } from 'react'
import { CaseData } from '@/app/page'

interface Module6Props {
  caseData: CaseData
  updateCaseData: (updates: Partial<CaseData>) => void
  onNext: () => void
  onBack: () => void
}

interface Medication {
  medicineClass: string
  activeIngredient: string
  name: string
  cdaCore: string
  cdaExecutive: string
  plansExcluded?: string
}

export default function Module6({ caseData, updateCaseData, onNext, onBack }: Module6Props) {
  const [medications, setMedications] = useState<Medication[]>([])
  const [selectedMedications, setSelectedMedications] = useState<Set<number>>(new Set())
  const [planFilter, setPlanFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (caseData.confirmedCondition) {
      fetchMedications()
    }
  }, [caseData.confirmedCondition])

  const fetchMedications = async () => {
    if (!caseData.confirmedCondition) return

    setLoading(true)
    try {
      const response = await fetch('/api/medications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ condition: caseData.confirmedCondition }),
      })

      if (!response.ok) {
        throw new Error('Failed to fetch medications')
      }

      const data = await response.json()
      setMedications(data.medications || [])

      // Preselect already selected medications
      if (caseData.selectedMedications.length > 0) {
        const existing = new Set(
          caseData.selectedMedications
            .map(med => {
              const found = data.medications.findIndex((m: Medication) => 
                m.name === med.name && m.activeIngredient === med.activeIngredient
              )
              return found >= 0 ? found : null
            })
            .filter((idx): idx is number => idx !== null)
        )
        setSelectedMedications(existing)
      }
    } catch (error) {
      console.error('Error fetching medications:', error)
      alert('Failed to fetch medications. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleMedication = (index: number) => {
    const newSelected = new Set(selectedMedications)
    if (newSelected.has(index)) {
      newSelected.delete(index)
    } else {
      newSelected.add(index)
    }
    setSelectedMedications(newSelected)
  }

  const isExcluded = (med: Medication) => {
    if (!med.plansExcluded) return false
    const excluded = med.plansExcluded.toLowerCase()
    if (planFilter === 'all') return false
    const planMap: Record<string, string> = {
      core: 'core',
      priority: 'priority',
      saver: 'saver',
      executive: 'executive',
      comprehensive: 'comprehensive',
    }
    const planName = planMap[planFilter.toLowerCase()]
    return planName ? excluded.includes(planName.toLowerCase()) : false
  }

  const handleConfirm = () => {
    const selected = medications
      .filter((_, idx) => selectedMedications.has(idx))
      .map(med => ({
        medicineClass: med.medicineClass,
        activeIngredient: med.activeIngredient,
        name: med.name,
        cda: planFilter === 'all' || ['core', 'priority', 'saver'].includes(planFilter) 
          ? med.cdaCore 
          : med.cdaExecutive,
      }))

    updateCaseData({ selectedMedications: selected })
    onNext()
  }

  const groupedMedications = medications.reduce((acc, med, index) => {
    if (!acc[med.medicineClass]) {
      acc[med.medicineClass] = []
    }
    acc[med.medicineClass].push({ ...med, index })
    return acc
  }, {} as Record<string, Array<Medication & { index: number }>>)

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-medium mb-2">Module 6: Medication Selection</h1>
        <p className="text-gray-600">Select medications for: <strong>{caseData.confirmedCondition}</strong></p>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Filter by Plan:</label>
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1C1C1C]"
        >
          <option value="all">All Plans</option>
          <option value="core">Core</option>
          <option value="priority">Priority</option>
          <option value="saver">Saver</option>
          <option value="executive">Executive</option>
          <option value="comprehensive">Comprehensive</option>
        </select>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg p-6 shadow-sm text-center">
          <p className="text-gray-500">Loading medications...</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg p-6 shadow-sm mb-6 max-h-[600px] overflow-y-auto">
            {Object.keys(groupedMedications).length === 0 ? (
              <p className="text-gray-500">No medications available for this condition.</p>
            ) : (
              <div className="space-y-6">
                {Object.entries(groupedMedications).map(([medicineClass, meds]) => (
                  <div key={medicineClass}>
                    <h3 className="text-lg font-medium mb-3">{medicineClass}</h3>
                    <div className="space-y-3">
                      {meds.map(({ index, ...med }) => {
                        const excluded = isExcluded(med)
                        return (
                          <label
                            key={index}
                            className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              excluded
                                ? 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                                : selectedMedications.has(index)
                                ? 'border-[#1C1C1C] bg-[#F7F9FB]'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={selectedMedications.has(index)}
                              onChange={() => toggleMedication(index)}
                              disabled={excluded}
                              className="mt-1 mr-3 w-5 h-5"
                            />
                            <div className="flex-1">
                              <div className="font-medium">{med.name}</div>
                              <div className="text-sm text-gray-600 mt-1">
                                Active Ingredient: {med.activeIngredient}
                              </div>
                              <div className="text-sm text-gray-600">
                                CDA (Core/Priority/Saver): {med.cdaCore}
                              </div>
                              <div className="text-sm text-gray-600">
                                CDA (Executive/Comprehensive): {med.cdaExecutive}
                              </div>
                              {med.plansExcluded && (
                                <div className="text-sm text-red-600 mt-1">
                                  Excluded from: {med.plansExcluded}
                                </div>
                              )}
                            </div>
                          </label>
                        )
                      })}
                    </div>
                  </div>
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
              disabled={selectedMedications.size === 0}
              className="bg-[#1C1C1C] text-white px-8 py-3 rounded-[12px] text-lg font-normal hover:bg-[#1C1C1C]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm Medications ({selectedMedications.size} selected)
            </button>
          </div>
        </>
      )}
    </div>
  )
}

