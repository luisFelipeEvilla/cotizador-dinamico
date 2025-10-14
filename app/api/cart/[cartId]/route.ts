import { NextRequest, NextResponse } from "next/server";
import { db, carts } from "@/lib/db";
import { eq } from "drizzle-orm";

// Función para emitir actualizaciones del carrito
function emitCartUpdate(cartId: string, cartData: any) {
  if ((global as any).io) {
    (global as any).io.to(`cart-${cartId}`).emit('cart-updated', cartData);
  }
}

// GET - Obtener carrito por ID para cotizaciones
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ cartId: string }> }
) {
  try {
    const { cartId } = await params;

    const cart = await db.select().from(carts).where(eq(carts.id, cartId)).limit(1);

    if (cart.length === 0) {
      return NextResponse.json(
        { error: "Carrito no encontrado" },
        { status: 404 }
      );
    }

    const cartData = cart[0];

    return NextResponse.json({
      id: cartData.id,
      items: cartData.items,
      totalItems: cartData.totalItems,
      totalPrice: parseFloat(cartData.totalPrice),
      createdAt: cartData.createdAt,
      updatedAt: cartData.updatedAt,
    });
  } catch (error) {
    console.error("Error al obtener carrito para cotización:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ cartId: string }> }
) {
  try {
    const { cartId } = await params;
    const body = await request.json();

    // Verificar que el carrito existe
    const existingCart = await db.select().from(carts).where(eq(carts.id, cartId)).limit(1);

    if (existingCart.length === 0) {
      return NextResponse.json(
        { error: "Carrito no encontrado" },
        { status: 404 }
      );
    }

    // Calcular totales si se proporcionan items
    let totalItems = body.totalItems;
    let totalPrice = body.totalPrice;

    if (body.items && Array.isArray(body.items)) {
      totalItems = body.items.reduce((sum: number, item: any) => sum + item.quantity, 0);
      totalPrice = body.items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
    }

    const updatedCart = await db.update(carts)
      .set({
        ...body,
        totalItems,
        totalPrice: totalPrice?.toString() || body.totalPrice,
        updatedAt: new Date(),
      })
      .where(eq(carts.id, cartId))
      .returning();

    const cartData = updatedCart[0];

    const cartResponse = {
      id: cartData.id,
      items: cartData.items,
      totalItems: cartData.totalItems,
      totalPrice: parseFloat(cartData.totalPrice),
    };

    // Emitir actualización via WebSocket
    emitCartUpdate(cartId, {
      cartId: cartData.id,
      items: cartData.items,
      totalItems: cartData.totalItems,
      totalPrice: parseFloat(cartData.totalPrice),
      updatedAt: cartData.updatedAt,
    });

    return NextResponse.json(cartResponse);
  } catch (error) {
    console.error("Error al actualizar carrito para cotización:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
