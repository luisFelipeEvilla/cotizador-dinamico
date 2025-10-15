import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '@/lib/types';

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;
}

interface CartActions {
  // Acciones puras de estado (sin lógica de API)
  setItems: (items: CartItem[]) => void;
  setTotalItems: (totalItems: number) => void;
  setTotalPrice: (totalPrice: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setInitialized: (initialized: boolean) => void;
  getItemQuantity: (productId: string) => number;
  clearCart: () => void;
  reset: () => void;
}

type CartStore = CartState & CartActions;

const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // Estado inicial
      items: [],
      totalItems: 0,
      totalPrice: 0,
      isLoading: false,
      error: null,
      isInitialized: false,

      // Acciones puras de estado
      setItems: (items) => {
        set({ items });
      },

      setTotalItems: (totalItems) => {
        set({ totalItems });
      },

      setTotalPrice: (totalPrice) => {
        set({ totalPrice });
      },

      setLoading: (isLoading) => {
        set({ isLoading });
      },

      setError: (error) => {
        set({ error });
      },

      setInitialized: (isInitialized) => {
        set({ isInitialized });
      },

      getItemQuantity: (productId) => {
        const { items } = get();
        const item = items.find(
          (item) => item.productId === productId
        );
        return item ? item.quantity : 0;
      },

      clearCart: () => {
        set({
          items: [],
          totalItems: 0,
          totalPrice: 0,
          error: null,
        });
      },

      reset: () => {
        set({
          items: [],
          totalItems: 0,
          totalPrice: 0,
          isLoading: false,
          error: null,
          isInitialized: false,
        });
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ 
        items: state.items,
        isInitialized: state.isInitialized 
      }),
    }
  )
);

export { useCartStore };
