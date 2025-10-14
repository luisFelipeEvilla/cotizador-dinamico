import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { db, carts, CartItem } from '@/lib/db';
import { eq } from 'drizzle-orm';

// GET - Obtener carrito del usuario
export async function GET() {
  try {
    //Buscar carrito existente
    let cart = await db.select().from(carts).limit(1);
    
    if (cart.length === 0) {
      // Crear carrito vacío si no existe
      const newCart = await db.insert(carts).values({
        items: [],
        totalItems: 0,
        totalPrice: '0',
      }).returning();
      
      cart = newCart;
    }

    const cartData = cart[0];

    return NextResponse.json({
      items: cartData.items,
      totalItems: cartData.totalItems,
      totalPrice: parseFloat(cartData.totalPrice),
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
    
    const body = await request.json();
    const { productId, name, sku, size, color, price, quantity, imageUrl, maxStock } = body;

    if (!productId || !name || !sku || !price || !quantity || !maxStock) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      );
    }

    // Buscar carrito existente
    let cart = await db.select().from(carts).limit(1);
    
    if (cart.length === 0) {
      // Crear carrito vacío si no existe
      const newCart = await db.insert(carts).values({
        items: [],
        totalItems: 0,
        totalPrice: '0',
      }).returning();
      cart = newCart;
    }

    const cartData = cart[0];
    const currentItems = cartData.items || [];

    // Buscar si el item ya existe
    const existingItemIndex = currentItems.findIndex(
      (item: CartItem) => item.productId === productId
    );

    let updatedItems: CartItem[];

    if (existingItemIndex > -1) {
      // Actualizar cantidad si ya existe
      updatedItems = [...currentItems];
      const existingItem = updatedItems[existingItemIndex];
      const newQuantity = Math.min(existingItem.quantity + quantity, maxStock);
      updatedItems[existingItemIndex] = {
        ...existingItem,
        quantity: newQuantity,
      };
    } else {
      // Agregar nuevo item con ID único
      const newItem: CartItem = {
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
      updatedItems = [...currentItems, newItem];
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

    const body = await request.json();
    const { items } = body;

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { error: 'Items debe ser un array' },
        { status: 400 }
      );
    }

    // Calcular totales
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Buscar carrito existente
    let cart = await db.select().from(carts).limit(1);
    
    if (cart.length === 0) {
      // Crear carrito si no existe
      const newCart = await db.insert(carts).values({
        items,
        totalItems,
        totalPrice: totalPrice.toString(),
      }).returning();
      
      return NextResponse.json({
        items: newCart[0].items,
        totalItems: newCart[0].totalItems,
        totalPrice: parseFloat(newCart[0].totalPrice),
      });
    } else {
      // Actualizar carrito existente
      const updatedCart = await db.update(carts)
        .set({
          items,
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
    }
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

    // Buscar carrito existente
    let cart = await db.select().from(carts).limit(1);
    
    if (cart.length === 0) {
      // Crear carrito vacío si no existe
      const newCart = await db.insert(carts).values({
        items: [],
        totalItems: 0,
        totalPrice: '0',
      }).returning();
      
      return NextResponse.json({
        items: newCart[0].items,
        totalItems: newCart[0].totalItems,
        totalPrice: parseFloat(newCart[0].totalPrice),
      });
    } else {
      // Limpiar carrito existente
      const updatedCart = await db.update(carts)
        .set({
          items: [],
          totalItems: 0,
          totalPrice: '0',
          updatedAt: new Date(),
        })
        .returning();

      return NextResponse.json({
        items: updatedCart[0].items,
        totalItems: updatedCart[0].totalItems,
        totalPrice: parseFloat(updatedCart[0].totalPrice),
      });
    }
  } catch (error) {
    console.error('Error al limpiar carrito:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
