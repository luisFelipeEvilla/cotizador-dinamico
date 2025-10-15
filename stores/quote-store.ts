import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Cart } from "@/lib/types";

interface QuoteState {
  quote: Cart | null;
  isLoading: boolean;
  error: string | null;
}

interface QuoteActions {
  // Acciones puras de estado (sin lógica de API)
  setQuote: (quote: Cart | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearQuote: () => void;
  reset: () => void;
}

type QuoteStore = QuoteState & QuoteActions;

const useQuoteStore = create<QuoteStore>()(
  persist(
    (set) => ({
      // Estado inicial
      quote: null,
      isLoading: false,
      error: null,

      // Acciones puras de estado
      setQuote: (quote) => {
        set({ quote });
      },

      setLoading: (isLoading) => {
        set({ isLoading });
      },

      setError: (error) => {
        set({ error });
      },

      clearQuote: () => {
        set({
          quote: null,
          error: null,
        });
      },

      reset: () => {
        set({
          quote: null,
          isLoading: false,
          error: null,
        });
      },
    }),
    {
      name: "quote-storage",
      partialize: (state) => ({
        quote: state.quote,
      }),
    }
  )
);

export { useQuoteStore };
