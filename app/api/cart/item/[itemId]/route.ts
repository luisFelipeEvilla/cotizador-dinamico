import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectToDatabase from '@/lib/mongodb';
import Cart from '@/models/Cart';

// PUT - Actualizar cantidad de un item específico
export async function PUT(
  request: NextRequest,
  { params }: { params: { itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const productId = params.itemId; // itemId ahora es productId
    const body = await request.json();
    const { quantity } = body;

    if (typeof quantity !== 'number' || quantity < 0) {
      return NextResponse.json(
        { error: 'Cantidad debe ser un número positivo' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    
    const cart = await Cart.findOne({ userId: session.user.id });
    
    if (!cart) {
      return NextResponse.json(
        { error: 'Carrito no encontrado' },
        { status: 404 }
      );
    }

    const itemIndex = cart.items.findIndex((item: any) => item.productId === productId);
    
    if (itemIndex === -1) {
      return NextResponse.json(
        { error: 'Item no encontrado en el carrito' },
        { status: 404 }
      );
    }

    if (quantity === 0) {
      // Eliminar item si la cantidad es 0
      cart.items.splice(itemIndex, 1);
    } else {
      // Actualizar cantidad
      cart.items[itemIndex].quantity = Math.min(quantity, cart.items[itemIndex].maxStock);
    }

    await cart.save();

    return NextResponse.json({
      items: cart.items,
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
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
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const productId = params.itemId; // itemId ahora es productId

    await connectToDatabase();
    
    const cart = await Cart.findOne({ userId: session.user.id });
    
    if (!cart) {
      return NextResponse.json(
        { error: 'Carrito no encontrado' },
        { status: 404 }
      );
    }

    const itemIndex = cart.items.findIndex((item: any) => item.productId === productId);
    
    if (itemIndex === -1) {
      return NextResponse.json(
        { error: 'Item no encontrado en el carrito' },
        { status: 404 }
      );
    }

    cart.items.splice(itemIndex, 1);
    await cart.save();

    return NextResponse.json({
      items: cart.items,
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
    });
  } catch (error) {
    console.error('Error al eliminar item del carrito:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
