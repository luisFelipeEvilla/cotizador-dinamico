'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useSocket } from './use-socket';

interface CartItem {
  id: string;
  productId: string;
  name: string;
  sku: string;
  size?: string;
  color?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  maxStock: number;
  customization?: any;
}

interface CartData {
  id: string;
  userId?: string;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
}

interface UseCartWebSocketReturn {
  cart: CartData | null;
  isLoading: boolean;
  error: string | null;
  isConnected: boolean;
  joinCart: (cartId: string) => void;
  leaveCart: (cartId: string) => void;
  refreshCart: () => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
}

export function useCartWebSocket(cartId: string): UseCartWebSocketReturn {
  const [cart, setCart] = useState<CartData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isConnected, joinCart, leaveCart, onCartUpdate, offCartUpdate } = useSocket();

  // Función para obtener el carrito desde la API
  const fetchCart = useCallback(async () => {
    if (!cartId) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch(`/api/cart/${cartId}`);
      
      if (!response.ok) {
        throw new Error('Error al obtener el carrito');
      }
      
      const cartData = await response.json();
      setCart(cartData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      console.error('Error al obtener carrito:', err);
    } finally {
      setIsLoading(false);
    }
  }, [cartId]);

  // Función para refrescar el carrito manualmente
  const refreshCart = useCallback(async () => {
    await fetchCart();
  }, [fetchCart]);

  // Efecto para obtener el carrito inicial
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Efecto para unirse/salir del carrito cuando cambia el cartId
  useEffect(() => {
    if (cartId && isConnected) {
      joinCart(cartId);
      
      return () => {
        if (cartId) {
          leaveCart(cartId);
        }
      };
    }
  }, [cartId, isConnected, joinCart, leaveCart]);

  // Función para manejar actualizaciones del carrito
  const handleCartUpdate = useCallback(async (data: any) => {
    console.log('Actualización de carrito recibida:', data);
    
    // Cuando recibimos una actualización del WebSocket, hacer una nueva consulta
    // para obtener los datos completos del carrito con toda la información
    try {
      const response = await fetch(`/api/cart/${cartId}`);
      if (response.ok) {
        const updatedCart = await response.json();
        setCart(updatedCart);
      }
    } catch (error) {
      console.error('Error al actualizar carrito después de WebSocket:', error);
      // Si falla la consulta, usar los datos del WebSocket como fallback
      setCart(prevCart => {
        if (!prevCart || prevCart.id !== data.cartId) {
          return prevCart;
        }
        
        return {
          ...prevCart,
          items: data.items,
          totalItems: data.totalItems,
          totalPrice: data.totalPrice,
          updatedAt: data.updatedAt,
        };
      });
    }
  }, [cartId]);

  // Efecto para escuchar actualizaciones del carrito
  useEffect(() => {
    if (isConnected) {
      onCartUpdate(handleCartUpdate);

      return () => {
        offCartUpdate(handleCartUpdate);
      };
    }
  }, [isConnected, onCartUpdate, offCartUpdate, handleCartUpdate]);

  // Función para actualizar cantidad de un item
  const updateQuantity = useCallback(async (productId: string, quantity: number) => {
    try {
      const response = await fetch(`/api/cart/item/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity }),
      });

      if (!response.ok) {
        throw new Error('Error al actualizar cantidad');
      }

      // El WebSocket se encargará de actualizar el estado automáticamente
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    }
  }, []);

  // Función para eliminar un item
  const removeItem = useCallback(async (productId: string) => {
    try {
      const response = await fetch(`/api/cart/item/${productId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Error al eliminar item');
      }

      // El WebSocket se encargará de actualizar el estado automáticamente
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    }
  }, []);

  return {
    cart,
    isLoading,
    error,
    isConnected,
    joinCart,
    leaveCart,
    refreshCart,
    updateQuantity,
    removeItem,
  };
}
