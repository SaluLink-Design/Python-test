'use client'

import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import Module1 from '@/components/modules/Module1'
import Module2 from '@/components/modules/Module2'
import Module3 from '@/components/modules/Module3'
import Module4 from '@/components/modules/Module4'
import Module5 from '@/components/modules/Module5'
import Module6 from '@/components/modules/Module6'
import Module7 from '@/components/modules/Module7'

export interface CaseData {
  clinicalNote: string
  identifiedConditions: string[]
  confirmedCondition: string | null
  selectedIcdCodes: Array<{ code: string; description: string }>
  diagnosticTests: Array<{ description: string; code: string; numCovered: string; selected: boolean }>
  managementTests: Array<{ description: string; code: string; numCovered: string; selected: boolean }>
  treatmentDocumentation: Record<string, { notes: string; images: File[] }>
  selectedMedications: Array<{ medicineClass: string; activeIngredient: string; name: string; cda: string }>
  registrationNote: string
}

export default function Home() {
  const [currentModule, setCurrentModule] = useState(1)
  const [caseData, setCaseData] = useState<CaseData>({
    clinicalNote: '',
    identifiedConditions: [],
    confirmedCondition: null,
    selectedIcdCodes: [],
    diagnosticTests: [],
    managementTests: [],
    treatmentDocumentation: {},
    selectedMedications: [],
    registrationNote: '',
  })

  const updateCaseData = (updates: Partial<CaseData>) => {
    setCaseData(prev => ({ ...prev, ...updates }))
  }

  const renderModule = () => {
    switch (currentModule) {
      case 1:
        return <Module1 caseData={caseData} updateCaseData={updateCaseData} onNext={() => setCurrentModule(2)} />
      case 2:
        return <Module2 caseData={caseData} updateCaseData={updateCaseData} onNext={() => setCurrentModule(3)} onBack={() => setCurrentModule(1)} />
      case 3:
        return <Module3 caseData={caseData} updateCaseData={updateCaseData} onNext={() => setCurrentModule(4)} onBack={() => setCurrentModule(2)} />
      case 4:
        return <Module4 caseData={caseData} updateCaseData={updateCaseData} onNext={() => setCurrentModule(5)} onBack={() => setCurrentModule(3)} />
      case 5:
        return <Module5 caseData={caseData} updateCaseData={updateCaseData} onNext={() => setCurrentModule(6)} onBack={() => setCurrentModule(4)} />
      case 6:
        return <Module6 caseData={caseData} updateCaseData={updateCaseData} onNext={() => setCurrentModule(7)} onBack={() => setCurrentModule(5)} />
      case 7:
        return <Module7 caseData={caseData} updateCaseData={updateCaseData} onBack={() => setCurrentModule(6)} />
      default:
        return <Module1 caseData={caseData} updateCaseData={updateCaseData} onNext={() => setCurrentModule(2)} />
    }
  }

  const handleNewCase = () => {
    setCaseData({
      clinicalNote: '',
      identifiedConditions: [],
      confirmedCondition: null,
      selectedIcdCodes: [],
      diagnosticTests: [],
      managementTests: [],
      treatmentDocumentation: {},
      selectedMedications: [],
      registrationNote: '',
    })
    setCurrentModule(1)
  }

  return (
    <div className="flex h-screen bg-[#F2F2F2]">
      <Sidebar onNewCase={handleNewCase} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-8">
          {renderModule()}
        </div>
      </main>
    </div>
  )
}

