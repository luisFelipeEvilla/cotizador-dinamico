import { NextRequest, NextResponse } from 'next/server'
import { PaymentMethodRepository } from '@/lib/repositories/PaymentMethodRepository'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const paymentMethodRepository = new PaymentMethodRepository()
    const paymentMethod = await paymentMethodRepository.findById(params.id)
    
    if (!paymentMethod) {
      return NextResponse.json(
        { error: 'Payment method not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ paymentMethod })
  } catch (error) {
    console.error('Error fetching payment method:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payment method' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { name, type, displayName, icon, isActive, requiresProof, sortOrder } = body
    
    // Validate type enum if provided
    if (type) {
      const validTypes = ['webpay', 'transfer', 'check']
      if (!validTypes.includes(type)) {
        return NextResponse.json(
          { error: 'Type must be one of: webpay, transfer, check' },
          { status: 400 }
        )
      }
    }
    
    const paymentMethodRepository = new PaymentMethodRepository()
    const updatedPaymentMethod = await paymentMethodRepository.update(params.id, {
      name,
      type,
      displayName,
      icon,
      isActive,
      requiresProof,
      sortOrder,
    })
    
    if (!updatedPaymentMethod) {
      return NextResponse.json(
        { error: 'Payment method not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ paymentMethod: updatedPaymentMethod })
  } catch (error) {
    console.error('Error updating payment method:', error)
    return NextResponse.json(
      { error: 'Failed to update payment method' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const paymentMethodRepository = new PaymentMethodRepository()
    const deleted = await paymentMethodRepository.delete(params.id)
    
    if (!deleted) {
      return NextResponse.json(
        { error: 'Payment method not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ message: 'Payment method deleted successfully' })
  } catch (error) {
    console.error('Error deleting payment method:', error)
    return NextResponse.json(
      { error: 'Failed to delete payment method' },
      { status: 500 }
    )
  }
}