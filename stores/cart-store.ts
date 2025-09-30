import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '@/lib/types';

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

interface CartActions {
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string, variantIndex: number) => number;
}

type CartStore = CartState & CartActions;

const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // Estado inicial
      items: [],
      totalItems: 0,
      totalPrice: 0,

      // Acciones
      addItem: (newItem) => {
        const { items } = get();
        const existingItemIndex = items.findIndex(
          (item) =>
            item.productId === newItem.productId &&
            item.variantIndex === newItem.variantIndex
        );

        let updatedItems: CartItem[];

        if (existingItemIndex > -1) {
          // Si el item ya existe, actualizar la cantidad
          updatedItems = [...items];
          const existingItem = updatedItems[existingItemIndex];
          const newQuantity = existingItem.quantity + newItem.quantity;
          
          updatedItems[existingItemIndex] = {
            ...existingItem,
            quantity: Math.min(newQuantity, newItem.maxStock),
          };
        } else {
          // Si es un item nuevo, agregarlo
          const cartItem: CartItem = {
            ...newItem,
            id: `${newItem.productId}-${newItem.variantIndex}-${Date.now()}`,
          };
          updatedItems = [...items, cartItem];
        }

        // Calcular totales
        const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        set({
          items: updatedItems,
          totalItems,
          totalPrice,
        });
      },

      removeItem: (id) => {
        const { items } = get();
        const updatedItems = items.filter((item) => item.id !== id);
        const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        set({
          items: updatedItems,
          totalItems,
          totalPrice,
        });
      },

      updateQuantity: (id, quantity) => {
        const { items } = get();
        const updatedItems = items.map((item) =>
          item.id === id
            ? { ...item, quantity: Math.min(quantity, item.maxStock) }
            : item
        );
        const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        set({
          items: updatedItems,
          totalItems,
          totalPrice,
        });
      },

      clearCart: () => {
        set({
          items: [],
          totalItems: 0,
          totalPrice: 0,
        });
      },

      getItemQuantity: (productId, variantIndex) => {
        const { items } = get();
        const item = items.find(
          (item) => item.productId === productId && item.variantIndex === variantIndex
        );
        return item ? item.quantity : 0;
      },
    }),
    {
      name: 'cart-storage', // nombre único para localStorage
      partialize: (state) => ({ items: state.items }), // solo persistir los items
    }
  )
);

export { useCartStore };
