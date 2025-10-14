import { NextRequest, NextResponse } from 'next/server'
import { PaymentMethodRepository } from '@/lib/repositories/PaymentMethodRepository'

export async function GET() {
  try {
    const paymentMethodRepository = new PaymentMethodRepository()
    const paymentMethods = await paymentMethodRepository.findAll()
    
    return NextResponse.json({ paymentMethods })
  } catch (error) {
    console.error('Error fetching payment methods:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payment methods' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, type, displayName, icon, requiresProof, sortOrder } = body
    
    // Validate required fields
    if (!name || !type || !displayName || !icon) {
      return NextResponse.json(
        { error: 'Name, type, displayName, and icon are required' },
        { status: 400 }
      )
    }
    
    // Validate type enum
    const validTypes = ['webpay', 'transfer', 'check']
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: 'Type must be one of: webpay, transfer, check' },
        { status: 400 }
      )
    }
    
    const paymentMethodRepository = new PaymentMethodRepository()
    const paymentMethod = await paymentMethodRepository.create({
      name,
      type,
      displayName,
      icon,
      requiresProof: requiresProof || false,
      sortOrder: sortOrder || 0,
    })
    
    return NextResponse.json({ paymentMethod }, { status: 201 })
  } catch (error) {
    console.error('Error creating payment method:', error)
    return NextResponse.json(
      { error: 'Failed to create payment method' },
      { status: 500 }
    )
  }
}