import { useCartStore } from '@/stores/cart-store';
import { useEffect } from 'react';
import { useSession } from 'next-auth/react';

export function useCart() {
  const { data: session } = useSession();
  const {
    items,
    totalItems,
    totalPrice,
    isLoading,
    error,
    isInitialized,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getItemQuantity,
    loadCart,
    setError,
  } = useCartStore();

  // Cargar carrito cuando el usuario se autentica
  useEffect(() => {
    if (session?.user?.id && !isInitialized) {
      loadCart();
    }
  }, [session?.user?.id, isInitialized, loadCart]);

  // No necesitamos sincronización automática con timeout
  // Las acciones individuales ya manejan la persistencia directamente

  return {
    items,
    totalItems,
    totalPrice,
    isLoading,
    error,
    isInitialized,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getItemQuantity,
    loadCart,
    setError,
  };
}
