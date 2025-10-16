import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Cart } from "@/lib/types";

interface QuoteState {
  quote: Cart | null;
  isLoading: boolean;
  error: string | null;
  selectedProductIds: string[];
  selectedCustomizationGroupIds: string[];
  customizationValues: Record<string, any>;
}

interface QuoteActions {
  // Acciones puras de estado (sin lógica de API)
  setQuote: (quote: Cart | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedProductIds: (productIds: string[]) => void;
  setSelectedCustomizationGroupIds: (groupIds: string[]) => void;
  setCustomizationValues: (values: Record<string, any>) => void;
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
      selectedProductIds: [],
      selectedCustomizationGroupIds: [],
      customizationValues: {},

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

      setSelectedProductIds: (selectedProductIds) => {
        set({ selectedProductIds });
      },

      setSelectedCustomizationGroupIds: (selectedCustomizationGroupIds) => {
        set({ selectedCustomizationGroupIds });
      },

      setCustomizationValues: (customizationValues) => {
        set({ customizationValues });
      },

      clearQuote: () => {
        set({
          quote: null,
          error: null,
          selectedProductIds: [],
          selectedCustomizationGroupIds: [],
          customizationValues: {},
        });
      },

      reset: () => {
        set({
          quote: null,
          isLoading: false,
          error: null,
          selectedProductIds: [],
          selectedCustomizationGroupIds: [],
          customizationValues: {},
        });
      },
    }),
    {
      name: "quote-storage",
      partialize: (state) => ({
        quote: state.quote,
        selectedProductIds: state.selectedProductIds,
        selectedCustomizationGroupIds: state.selectedCustomizationGroupIds,
        customizationValues: state.customizationValues,
      }),
    }
  )
);

export { useQuoteStore };
