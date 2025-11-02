import { NextRequest, NextResponse } from 'next/server'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

export async function POST(request: NextRequest) {
  try {
    const caseData = await request.json()

    const doc = new jsPDF()

    // Title
    doc.setFontSize(20)
    doc.text('SaluLink Chronic Treatment Claim', 14, 20)

    // Clinical Note
    doc.setFontSize(14)
    doc.text('Clinical Note:', 14, 35)
    doc.setFontSize(10)
    const clinicalNoteLines = doc.splitTextToSize(caseData.clinicalNote || 'N/A', 180)
    doc.text(clinicalNoteLines, 14, 42)

    let yPos = clinicalNoteLines.length * 7 + 50

    // Confirmed Condition
    doc.setFontSize(14)
    doc.text(`Confirmed Condition: ${caseData.confirmedCondition || 'N/A'}`, 14, yPos)
    yPos += 15

    // ICD Codes
    doc.setFontSize(14)
    doc.text('Selected ICD-10 Codes:', 14, yPos)
    yPos += 10

    const icdTableData = caseData.selectedIcdCodes.map((icd: any) => [
      icd.code,
      icd.description,
    ])

    autoTable(doc, {
      startY: yPos,
      head: [['ICD Code', 'Description']],
      body: icdTableData.length > 0 ? icdTableData : [['N/A', 'No codes selected']],
      theme: 'striped',
      headStyles: { fillColor: [28, 28, 28] },
    })

    yPos = (doc as any).lastAutoTable.finalY + 15

    // Diagnostic Tests
    doc.setFontSize(14)
    doc.text('Diagnostic Tests:', 14, yPos)
    yPos += 10

    const diagTableData = caseData.diagnosticTests
      .filter((t: any) => t.selected)
      .map((test: any) => [
        test.description || 'N/A',
        test.code || 'N/A',
        test.numCovered || 'N/A',
      ])

    autoTable(doc, {
      startY: yPos,
      head: [['Test Description', 'Code', 'Number Covered']],
      body: diagTableData.length > 0 ? diagTableData : [['N/A', 'N/A', 'N/A']],
      theme: 'striped',
      headStyles: { fillColor: [28, 28, 28] },
    })

    yPos = (doc as any).lastAutoTable.finalY + 15

    // Management Tests
    doc.setFontSize(14)
    doc.text('Ongoing Management Tests:', 14, yPos)
    yPos += 10

    const mgmtTableData = caseData.managementTests
      .filter((t: any) => t.selected)
      .map((test: any) => [
        test.description || 'N/A',
        test.code || 'N/A',
        test.numCovered || 'N/A',
      ])

    autoTable(doc, {
      startY: yPos,
      head: [['Test Description', 'Code', 'Number Covered']],
      body: mgmtTableData.length > 0 ? mgmtTableData : [['N/A', 'N/A', 'N/A']],
      theme: 'striped',
      headStyles: { fillColor: [28, 28, 28] },
    })

    yPos = (doc as any).lastAutoTable.finalY + 15

    // Medications
    doc.setFontSize(14)
    doc.text('Selected Medications:', 14, yPos)
    yPos += 10

    const medTableData = caseData.selectedMedications.map((med: any) => [
      med.medicineClass || 'N/A',
      med.activeIngredient || 'N/A',
      med.name || 'N/A',
      med.cda || 'N/A',
    ])

    autoTable(doc, {
      startY: yPos,
      head: [['Medicine Class', 'Active Ingredient', 'Name', 'CDA']],
      body: medTableData.length > 0 ? medTableData : [['N/A', 'N/A', 'N/A', 'N/A']],
      theme: 'striped',
      headStyles: { fillColor: [28, 28, 28] },
    })

    yPos = (doc as any).lastAutoTable.finalY + 15

    // Registration Note
    doc.setFontSize(14)
    doc.text('Patient Registration Note:', 14, yPos)
    yPos += 10
    doc.setFontSize(10)
    const regNoteLines = doc.splitTextToSize(caseData.registrationNote || 'N/A', 180)
    doc.text(regNoteLines, 14, yPos)

    const pdfOutput = doc.output('arraybuffer')
    const pdfBuffer = Buffer.from(pdfOutput)

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="salulink-claim-${Date.now()}.pdf"`,
      },
    })
  } catch (error) {
    console.error('Error generating PDF:', error)
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    )
  }
}

