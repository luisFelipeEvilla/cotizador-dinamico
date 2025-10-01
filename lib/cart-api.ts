import { CartItem, Cart } from '@/lib/types';

const API_BASE = '/api/cart';

export class CartAPI {
  static async getCart(): Promise<Cart> {
    const response = await fetch(API_BASE);
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener carrito');
    }
    
    return response.json();
  }

  static async addItem(item: Omit<CartItem, 'id'>): Promise<Cart> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(item),
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al agregar item al carrito');
    }
    
    return response.json();
  }

  static async updateItem(productId: string, quantity: number): Promise<Cart> {
    const response = await fetch(`${API_BASE}/item/${productId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ quantity }),
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      if (response.status === 404) {
        throw new Error('Item no encontrado');
      }
      throw new Error('Error al actualizar item del carrito');
    }
    
    return response.json();
  }

  static async removeItem(productId: string): Promise<Cart> {
    const response = await fetch(`${API_BASE}/item/${productId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      if (response.status === 404) {
        throw new Error('Item no encontrado');
      }
      throw new Error('Error al eliminar item del carrito');
    }
    
    return response.json();
  }

  static async updateCart(items: CartItem[]): Promise<Cart> {
    const response = await fetch(API_BASE, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ items }),
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al actualizar carrito');
    }
    
    return response.json();
  }

  static async clearCart(): Promise<Cart> {
    const response = await fetch(API_BASE, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al limpiar carrito');
    }
    
    return response.json();
  }
}
