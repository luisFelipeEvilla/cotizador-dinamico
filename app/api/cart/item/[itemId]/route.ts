import { NextRequest, NextResponse } from 'next/server';
import { db, carts, CartItem } from '@/lib/db';
import { eq } from 'drizzle-orm';

// PUT - Actualizar cantidad de un item específico
export async function PUT(
  request: NextRequest,
  { params }: { params: { itemId: string } }
) {
  try {
    const productId = params.itemId; // itemId ahora es productId
    const body = await request.json();
    const { quantity } = body;

    if (typeof quantity !== 'number' || quantity < 0) {
      return NextResponse.json(
        { error: 'Cantidad debe ser un número positivo' },
        { status: 400 }
      );
    }

    // Buscar carrito existente
    let cart = await db.select().from(carts).limit(1);
    
    if (cart.length === 0) {
      return NextResponse.json(
        { error: 'Carrito no encontrado' },
        { status: 404 }
      );
    }

    const cartData = cart[0];
    const currentItems = cartData.items || [];
    const itemIndex = currentItems.findIndex((item: CartItem) => item.productId === productId);
    
    if (itemIndex === -1) {
      return NextResponse.json(
        { error: 'Item no encontrado en el carrito' },
        { status: 404 }
      );
    }

    let updatedItems: CartItem[];

    if (quantity === 0) {
      // Eliminar item si la cantidad es 0
      updatedItems = currentItems.filter((_, index) => index !== itemIndex);
    } else {
      // Actualizar cantidad
      updatedItems = [...currentItems];
      updatedItems[itemIndex] = {
        ...updatedItems[itemIndex],
        quantity: Math.min(quantity, updatedItems[itemIndex].maxStock),
      };
    }

    // Calcular totales
    const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Actualizar carrito
    const updatedCart = await db.update(carts)
      .set({
        items: updatedItems,
        totalItems,
        totalPrice: totalPrice.toString(),
        updatedAt: new Date(),
      })
      .returning();

    return NextResponse.json({
      items: updatedCart[0].items,
      totalItems: updatedCart[0].totalItems,
      totalPrice: parseFloat(updatedCart[0].totalPrice),
    });
  } catch (error) {
    console.error('Error al actualizar item del carrito:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar item específico del carrito
export async function DELETE(
  request: NextRequest,
  { params }: { params: { itemId: string } }
) {
  try { 
    const productId = params.itemId; // itemId ahora es productId

    // Buscar carrito existente
    let cart = await db.select().from(carts).limit(1);
    
    if (cart.length === 0) {
      return NextResponse.json(
        { error: 'Carrito no encontrado' },
        { status: 404 }
      );
    }

    const cartData = cart[0];
    const currentItems = cartData.items || [];
    const itemIndex = currentItems.findIndex((item: CartItem) => item.productId === productId);
    
    if (itemIndex === -1) {
      return NextResponse.json(
        { error: 'Item no encontrado en el carrito' },
        { status: 404 }
      );
    }

    // Eliminar item del array
    const updatedItems = currentItems.filter((_, index) => index !== itemIndex);

    // Calcular totales
    const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Actualizar carrito
    const updatedCart = await db.update(carts)
      .set({
        items: updatedItems,
        totalItems,
        totalPrice: totalPrice.toString(),
        updatedAt: new Date(),
      })
      .returning();

    return NextResponse.json({
      items: updatedCart[0].items,
      totalItems: updatedCart[0].totalItems,
      totalPrice: parseFloat(updatedCart[0].totalPrice),
    });
  } catch (error) {
    console.error('Error al eliminar item del carrito:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
