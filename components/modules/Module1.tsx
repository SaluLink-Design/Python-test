'use client'

import { useState } from 'react'
import { CaseData } from '@/app/page'

interface Module1Props {
  caseData: CaseData
  updateCaseData: (updates: Partial<CaseData>) => void
  onNext: () => void
}

export default function Module1({ caseData, updateCaseData, onNext }: Module1Props) {
  const [clinicalNote, setClinicalNote] = useState(caseData.clinicalNote)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [identifiedConditions, setIdentifiedConditions] = useState<string[]>(caseData.identifiedConditions)

  const handleAnalyze = async () => {
    if (!clinicalNote.trim()) {
      alert('Please enter a clinical note')
      return
    }

    setIsAnalyzing(true)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ clinicalNote }),
      })

      if (!response.ok) {
        throw new Error('Analysis failed')
      }

      const data = await response.json()
      setIdentifiedConditions(data.conditions || [])
      updateCaseData({
        clinicalNote,
        identifiedConditions: data.conditions || [],
      })
    } catch (error) {
      console.error('Error analyzing note:', error)
      alert('Failed to analyze clinical note. Please try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="w-[115px] h-[116px] bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <span className="text-white text-2xl font-bold">A</span>
          </div>
          <h1 className="text-[39px] font-normal">Authi 1.0</h1>
        </div>
      </div>

      <div className="bg-white rounded-[15px] p-6 mb-6 shadow-sm">
        <label className="block text-[18px] font-medium mb-3 text-black">
          Patient Notes:
        </label>
        <textarea
          value={clinicalNote}
          onChange={(e) => setClinicalNote(e.target.value)}
          placeholder="Enter or paste patient notes here..."
          className="w-full h-32 p-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1C1C1C] resize-none"
        />
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="bg-[#1C1C1C] text-white px-8 py-3 rounded-[12px] text-lg font-normal hover:bg-[#1C1C1C]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAnalyzing ? 'Analyzing...' : 'Process Note'}
        </button>
      </div>

      {identifiedConditions.length > 0 && (
        <div className="mt-8 bg-white rounded-[10px] p-6 shadow-sm">
          <h2 className="text-[18px] font-medium mb-4 text-black">Identified Conditions:</h2>
          <ul className="space-y-2">
            {identifiedConditions.map((condition, index) => (
              <li key={index} className="p-3 bg-[#F7F9FB] rounded-lg">
                {condition}
              </li>
            ))}
          </ul>
          <button
            onClick={onNext}
            className="mt-6 bg-[#1C1C1C] text-white px-8 py-3 rounded-[12px] text-lg font-normal hover:bg-[#1C1C1C]/90 transition-colors"
          >
            Continue to Condition Confirmation
          </button>
        </div>
      )}
    </div>
  )
}

