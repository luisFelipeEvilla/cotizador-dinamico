import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '@/lib/types';
import { CartAPI } from '@/lib/cart-api';

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;
}

interface CartActions {
  addItem: (item: Omit<CartItem, 'id'>) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getItemQuantity: (productId: string) => number;
  loadCart: () => Promise<void>;
  setError: (error: string | null) => void;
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

      // Acciones
      addItem: async (newItem) => {
        set({ isLoading: true, error: null });
        
        try {
          const cart = await CartAPI.addItem(newItem);
          set({
            items: cart.items,
            totalItems: cart.totalItems,
            totalPrice: cart.totalPrice,
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Error al agregar item',
            isLoading: false,
          });
          throw error;
        }
      },

      removeItem: async (productId) => {
        set({ isLoading: true, error: null });
        
        try {
          const cart = await CartAPI.removeItem(productId);
          set({
            items: cart.items,
            totalItems: cart.totalItems,
            totalPrice: cart.totalPrice,
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Error al eliminar item',
            isLoading: false,
          });
          throw error;
        }
      },

      updateQuantity: async (productId, quantity) => {
        set({ isLoading: true, error: null });
        
        try {
          const cart = await CartAPI.updateItem(productId, quantity);
          set({
            items: cart.items,
            totalItems: cart.totalItems,
            totalPrice: cart.totalPrice,
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Error al actualizar cantidad',
            isLoading: false,
          });
          throw error;
        }
      },

      clearCart: async () => {
        set({ isLoading: true, error: null });
        
        try {
          const cart = await CartAPI.clearCart();
          set({
            items: cart.items,
            totalItems: cart.totalItems,
            totalPrice: cart.totalPrice,
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Error al limpiar carrito',
            isLoading: false,
          });
          throw error;
        }
      },

      getItemQuantity: (productId) => {
        const { items } = get();
        const item = items.find(
          (item) => item.productId === productId
        );
        return item ? item.quantity : 0;
      },

      loadCart: async () => {
        set({ isLoading: true, error: null });
        
        try {
          const cart = await CartAPI.getCart();

          set({
            items: cart.items,
            totalItems: cart.totalItems,
            totalPrice: cart.totalPrice,
            isLoading: false,
            isInitialized: true,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Error al cargar carrito',
            isLoading: false,
            isInitialized: true,
          });
        }
      },

      setError: (error) => {
        set({ error });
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
