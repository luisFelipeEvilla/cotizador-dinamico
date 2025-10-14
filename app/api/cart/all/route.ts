import { NextRequest, NextResponse } from 'next/server';
import { db, carts } from '@/lib/db';
import { desc } from 'drizzle-orm';

// GET - Obtener todos los carritos (cotizaciones)
export async function GET() {
  try {
    // Obtener todos los carritos con información básica
    const cartsData = await db.select({
      id: carts.id,
      totalItems: carts.totalItems,
      totalPrice: carts.totalPrice,
      createdAt: carts.createdAt,
      updatedAt: carts.updatedAt,
    }).from(carts).orderBy(desc(carts.updatedAt));

    // Formatear la respuesta para mostrar información de cotización
    const quotes = cartsData.map(cart => ({
      id: cart.id,
      totalItems: cart.totalItems,
      totalPrice: parseFloat(cart.totalPrice),
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
      // Información adicional para la UI
      displayName: `Cotización #${cart.id.slice(-6)}`,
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
