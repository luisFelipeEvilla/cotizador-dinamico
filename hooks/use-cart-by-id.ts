import { useState, useEffect } from 'react';
import { Cart } from '@/lib/types';

export function useCartById(cartId: string | null) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!cartId) {
      setCart(null);
      return;
    }

    const fetchCart = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`/api/cart/${cartId}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Carrito no encontrado');
          }
          throw new Error('Error al cargar el carrito');
        }
        
        const cartData = await response.json();
        setCart(cartData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
        setCart(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCart();
  }, [cartId]);

  return { cart, isLoading, error };
}
