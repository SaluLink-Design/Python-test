import { NextRequest, NextResponse } from 'next/server'

const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:5000'

export async function POST(request: NextRequest) {
  try {
    const { condition } = await request.json()

    if (!condition) {
      return NextResponse.json(
        { error: 'Condition is required' },
        { status: 400 }
      )
    }

    const response = await fetch(`${PYTHON_API_URL}/api/treatment-protocols`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ condition }),
    })

    if (!response.ok) {
      throw new Error('Python API error')
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error in treatment protocols API:', error)
    return NextResponse.json(
      { error: 'Failed to fetch treatment protocols', diagnostic: [], management: [] },
      { status: 500 }
    )
  }
}

