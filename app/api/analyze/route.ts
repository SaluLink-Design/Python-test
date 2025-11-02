import { NextRequest, NextResponse } from 'next/server'

const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:5000'

export async function POST(request: NextRequest) {
  try {
    const { clinicalNote } = await request.json()

    if (!clinicalNote) {
      return NextResponse.json(
        { error: 'Clinical note is required' },
        { status: 400 }
      )
    }

    const response = await fetch(`${PYTHON_API_URL}/api/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ clinicalNote }),
    })

    if (!response.ok) {
      throw new Error('Python API error')
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error in analyze API:', error)
    return NextResponse.json(
      { error: 'Failed to analyze clinical note', conditions: [] },
      { status: 500 }
    )
  }
}

