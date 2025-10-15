"use client";

import { createContext, useContext, ReactNode } from 'react';
import { useCartStore } from '@/stores/cart-store';
import { useQuoteStore } from '@/stores/quote-store';

interface CartContextType {
  // Cart functionality
  cart: {
    items: any[];
    totalItems: number;
    totalPrice: number;
    isLoading: boolean;
    error: string | null;
    addItem: (item: any) => Promise<void>;
    removeItem: (productId: string) => Promise<void>;
    updateQuantity: (productId: string, quantity: number) => Promise<void>;
    clearCart: () => Promise<void>;
    getItemQuantity: (productId: string) => number;
    loadCart: () => Promise<void>;
    setError: (error: string | null) => void;
  };
  
  // Quote functionality
  quote: {
    currentQuote: any | null;
    isLoading: boolean;
    error: string | null;
    savedQuotes: any[];
    isLoadingQuotes: boolean;
    quotesError: string | null;
    fetchQuote: (token: string) => Promise<void>;
    clearCurrentQuote: () => void;
    setError: (error: string | null) => void;
    fetchSavedQuotes: () => Promise<void>;
    clearSavedQuotes: () => void;
    setQuotesError: (error: string | null) => void;
    reset: () => void;
  };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const cartStore = useCartStore();
  const quoteStore = useQuoteStore();

  const contextValue: CartContextType = {
    cart: {
      items: cartStore.items,
      totalItems: cartStore.totalItems,
      totalPrice: cartStore.totalPrice,
      isLoading: cartStore.isLoading,
      error: cartStore.error,
      addItem: cartStore.addItem,
      removeItem: cartStore.removeItem,
      updateQuantity: cartStore.updateQuantity,
      clearCart: cartStore.clearCart,
      getItemQuantity: cartStore.getItemQuantity,
      loadCart: cartStore.loadCart,
      setError: cartStore.setError,
    },
    quote: {
      currentQuote: quoteStore.quote,
      isLoading: quoteStore.isLoading,
      error: quoteStore.error,
      savedQuotes: quoteStore.savedQuotes,
      isLoadingQuotes: quoteStore.isLoadingQuotes,
      quotesError: quoteStore.quotesError,
      fetchQuote: quoteStore.fetchQuote,
      clearCurrentQuote: quoteStore.clearCurrentQuote,
      setError: quoteStore.setError,
      fetchSavedQuotes: quoteStore.fetchSavedQuotes,
      clearSavedQuotes: quoteStore.clearSavedQuotes,
      setQuotesError: quoteStore.setQuotesError,
      reset: quoteStore.reset,
    },
  };

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
}
