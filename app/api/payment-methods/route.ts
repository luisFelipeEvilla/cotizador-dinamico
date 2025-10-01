import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import PaymentMethod from '@/models/PaymentMethod';
import { paymentMethodSchema } from '@/lib/schemas';

// GET /api/payment-methods - Obtener todos los métodos de pago
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Para usuarios no autenticados, solo devolver métodos activos
    const isAdmin = session?.user?.role === 'admin';
    
    await connectDB();
    
    const query = isAdmin ? {} : { isActive: true };
    const paymentMethods = await PaymentMethod.find(query)
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    return NextResponse.json(paymentMethods);
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// POST /api/payment-methods - Crear nuevo método de pago
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = paymentMethodSchema.parse(body);

    await connectDB();
    
    const paymentMethod = new PaymentMethod(validatedData);
    await paymentMethod.save();

    return NextResponse.json(paymentMethod, { status: 201 });
  } catch (error) {
    console.error('Error creating payment method:', error);
    
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json(
        { error: 'Datos de validación incorrectos' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
