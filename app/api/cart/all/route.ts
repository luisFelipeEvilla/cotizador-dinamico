import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectToDatabase from '@/lib/mongodb';
import Cart from '@/models/Cart';

// GET - Obtener todos los carritos (cotizaciones)
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    // if (!session?.user?.id) {
    //   return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    // }

    await connectToDatabase();
    
    // Obtener todos los carritos con información básica
    const carts = await Cart.find({})
      .select('_id userId totalItems totalPrice createdAt updatedAt')
      .sort({ updatedAt: -1 }); // Más recientes primero

    // Formatear la respuesta para mostrar información de cotización
    const quotes = carts.map(cart => ({
      id: cart._id.toString(),
      userId: cart.userId,
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
      // Información adicional para la UI
      displayName: `Cotización #${cart._id.toString().slice(-6)}`,
      lastUpdated: cart.updatedAt.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }));

    return NextResponse.json({
      quotes,
      total: quotes.length
    });
  } catch (error) {
    console.error('Error al obtener cotizaciones:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
