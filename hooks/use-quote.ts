"use client";
import { useEffect } from "react";
import { useQuoteStore } from "@/stores/quote-store";
import cotizadorClient from "@/services/api.service";

export function useQuote(token: string) {
  const { quote, isLoading, error, setQuote, setLoading, setError } =
    useQuoteStore();

  useEffect(() => {
    if (token) {
      fetchQuote(token);
    }
  }, [token]);

  async function fetchQuote(token: string) {
    try {
      setLoading(true);
      const response = await cotizadorClient.get(`/cart/${token}`);
      setQuote(response.data);
      setError(null);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  return {
    quote,
    isLoading,
    error,
    refetch: () => token && fetchQuote(token),
    clearError: () => setError(null),
  };
}
