import { eq, and } from 'drizzle-orm'
import { db, carts, type Cart, type CartItem } from '../db'
import { v4 as uuidv4 } from 'uuid'

export class CartRepository {

  async findByUserId(userId: string): Promise<Cart | null> {
    const result = await db.select().from(carts).where(eq(carts.userId, userId)).limit(1)
    return result[0] || null
  }

  async create(cartData: Partial<Cart>): Promise<Cart> {
    const result = await db.insert(carts).values({
      userId: cartData.userId!,
      items: cartData.items || [],
      totalItems: cartData.totalItems || 0,
      totalPrice: cartData.totalPrice || '0',
    }).returning()
    return result[0]
  }

  async update(userId: string, cartData: Partial<Cart>): Promise<Cart | null> {
    await db.update(carts)
      .set({
        ...cartData,
        updatedAt: new Date(),
      })
      .where(eq(carts.userId, userId))
    return this.findByUserId(userId)
  }

  async delete(userId: string): Promise<boolean> {
    const result = await db.delete(carts).where(eq(carts.userId, userId))
    return result.length !== 0
  }

  async addItem(userId: string, item: CartItem): Promise<Cart | null> {
    const cart = await this.findByUserId(userId)
    
    if (!cart) {
      // Create new cart if it doesn't exist
      const newCart = await this.create({
        userId,
        items: [{ ...item, id: uuidv4() }],
        totalItems: item.quantity,
        totalPrice: (item.price * item.quantity).toString()
      })
      return newCart
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      cartItem => cartItem.productId === item.productId && 
                  cartItem.size === item.size && 
                  cartItem.color === item.color
    )

    let updatedItems = [...cart.items]

    if (existingItemIndex >= 0) {
      // Update existing item quantity
      updatedItems[existingItemIndex].quantity += item.quantity
    } else {
      // Add new item
      updatedItems.push({ ...item, id: uuidv4() })
    }

    // Recalculate totals
    const totalItems = updatedItems.reduce((sum, cartItem) => sum + cartItem.quantity, 0)
    const totalPrice = updatedItems.reduce((sum, cartItem) => sum + (cartItem.price * cartItem.quantity), 0)

    return this.update(userId, {
      items: updatedItems,
      totalItems,
      totalPrice: totalPrice.toString()
    })
  }

  async updateItemQuantity(userId: string, itemId: string, quantity: number): Promise<Cart | null> {
    const cart = await this.findByUserId(userId)
    if (!cart) return null

    const itemIndex = cart.items.findIndex(item => item.id === itemId)
    if (itemIndex === -1) return cart

    let updatedItems = [...cart.items]

    if (quantity <= 0) {
      // Remove item if quantity is 0 or negative
      updatedItems.splice(itemIndex, 1)
    } else {
      updatedItems[itemIndex].quantity = quantity
    }

    // Recalculate totals
    const totalItems = updatedItems.reduce((sum, cartItem) => sum + cartItem.quantity, 0)
    const totalPrice = updatedItems.reduce((sum, cartItem) => sum + (cartItem.price * cartItem.quantity), 0)

    return this.update(userId, {
      items: updatedItems,
      totalItems,
      totalPrice: totalPrice.toString()
    })
  }
  
  async removeItem(userId: string, itemId: string): Promise<Cart | null> {
    const cart = await this.findByUserId(userId)
    if (!cart) return null

    const updatedItems = cart.items.filter(item => item.id !== itemId)

    // Recalculate totals
    const totalItems = updatedItems.reduce((sum, cartItem) => sum + cartItem.quantity, 0)
    const totalPrice = updatedItems.reduce((sum, cartItem) => sum + (cartItem.price * cartItem.quantity), 0)

    return this.update(userId, {
      items: updatedItems,
      totalItems,
      totalPrice: totalPrice.toString()
    })
  }

  async clearCart(userId: string): Promise<Cart | null> {
    return this.update(userId, {
      items: [],
      totalItems: 0,
      totalPrice: '0'
    })
  }

  async count(): Promise<number> {
    const result = await db.select({ count: carts.id }).from(carts)
    return result.length
  }
}
