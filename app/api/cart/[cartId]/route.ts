import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Cart from "@/models/Cart";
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

    await connectToDatabase();

    const cart = await Cart.findById(cartId);

    if (!cart) {
      return NextResponse.json(
        { error: "Carrito no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: cart._id,
      userId: cart.userId,
      items: cart.items,
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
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

    await connectToDatabase();

    const cart = await Cart.findByIdAndUpdate(cartId, body, { new: true });

    if (!cart) {
      return NextResponse.json(
        { error: "Carrito no encontrado" },
        { status: 404 }
      );
    }

    const cartResponse = {
      id: cart._id,
      userId: cart.userId,
      items: cart.items,
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
    };

    // Emitir actualización via WebSocket
    emitCartUpdate(cartId, {
      cartId: cart._id.toString(),
      userId: cart.userId,
      items: cart.items,
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
      updatedAt: cart.updatedAt,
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
