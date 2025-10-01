import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectToDatabase from '@/lib/mongodb';
import Cart, { ICartItem } from '@/models/Cart';
import { CartItem } from '@/lib/types';

// GET - Obtener carrito del usuario
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    await connectToDatabase();
    
    let cart = await Cart.findOne({ userId: session.user.id });
    
    if (!cart) {
      // Crear carrito vacío si no existe
      cart = new Cart({
        userId: session.user.id,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      });
      await cart.save();
    }

    return NextResponse.json({
      items: cart.items,
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
    });
  } catch (error) {
    console.error('Error al obtener carrito:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// POST - Agregar item al carrito
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { productId, name, sku, size, color, price, quantity, imageUrl, maxStock } = body;

    if (!productId || !name || !sku || !price || !quantity || !maxStock) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    
    let cart = await Cart.findOne({ userId: session.user.id });
    
    if (!cart) {
      cart = new Cart({
        userId: session.user.id,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      });
    }

    // Buscar si el item ya existe
    const existingItemIndex = cart.items.findIndex(
      (item: ICartItem) => item.productId === productId
    );

    if (existingItemIndex > -1) {
      // Actualizar cantidad si ya existe
      const existingItem = cart.items[existingItemIndex];
      const newQuantity = Math.min(existingItem.quantity + quantity, maxStock);
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // Agregar nuevo item con ID único
      const newItem = {
        id: `${productId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        productId,
        name,
        sku,
        size,
        color,
        price,
        quantity: Math.min(quantity, maxStock),
        imageUrl,
        maxStock,
      };
      cart.items.push(newItem);
    }

    await cart.save();

    return NextResponse.json({
      items: cart.items,
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
    });
  } catch (error) {
    console.error('Error al agregar item al carrito:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar carrito completo
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { items } = body;

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { error: 'Items debe ser un array' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    
    let cart = await Cart.findOne({ userId: session.user.id });
    
    if (!cart) {
      cart = new Cart({
        userId: session.user.id,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      });
    }

    cart.items = items;
    await cart.save();

    return NextResponse.json({
      items: cart.items,
      totalItems: cart.totalItems,
      totalPrice: cart.totalPrice,
    });
  } catch (error) {
    console.error('Error al actualizar carrito:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Limpiar carrito
export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    await connectToDatabase();
    
    await Cart.findOneAndUpdate(
      { userId: session.user.id },
      { items: [], totalItems: 0, totalPrice: 0 },
      { upsert: true }
    );

    return NextResponse.json({
      items: [],
      totalItems: 0,
      totalPrice: 0,
    });
  } catch (error) {
    console.error('Error al limpiar carrito:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
