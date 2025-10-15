import { CartItem, Cart } from '@/lib/types';
import { cotizadorClient } from '@/services/api.service';

const API_BASE = '/cart';

export class CartAPI {
  // Obtener el carrito actual (primer carrito disponible)
  static async getCart(): Promise<Cart> {
    const response = await cotizadorClient.get<Cart>(API_BASE);
    return response.data;
  }

  // Crear un nuevo carrito vacío
  static async createCart(): Promise<Cart> {
    const response = await cotizadorClient.post<Cart>(API_BASE);
    return response.data;
  }

  // Agregar item al carrito
  static async addItem(item: Omit<CartItem, 'id'>): Promise<Cart> {
    const response = await cotizadorClient.post<Cart>(`${API_BASE}/items`, item);
    return response.data;
  }

  // Actualizar cantidad de un item
  static async updateItem(productId: string, quantity: number): Promise<Cart> {
    const response = await cotizadorClient.put<Cart>(`${API_BASE}/items/${productId}/quantity`, { quantity });
    return response.data;
  }

  // Eliminar un item del carrito
  static async removeItem(productId: string): Promise<Cart> {
    const response = await cotizadorClient.delete<Cart>(`${API_BASE}/items/${productId}`);
    return response.data;
  }
  // Actualizar carrito completo
  static async updateCart(items: CartItem[]): Promise<Cart> {
    // Primero obtenemos el carrito actual
    const currentCart = await this.getCart();
    const response = await cotizadorClient.put<Cart>(`${API_BASE}/${currentCart.id}`, { items });
    return response.data;
  }

  // Limpiar carrito
  static async clearCart(): Promise<Cart> {
    const response = await cotizadorClient.post<Cart>(`${API_BASE}/clear`);
    return response.data;
  }

  // Obtener todos los carritos (cotizaciones)
  static async getAllCarts(): Promise<any[]> {
    const response = await cotizadorClient.get<any[]>(API_BASE);
    return response.data;
  }

  // Obtener carrito por ID
  static async getCartById(id: string): Promise<Cart> {
    const response = await cotizadorClient.get<Cart>(`${API_BASE}/${id}`);
    return response.data;
  }
}
