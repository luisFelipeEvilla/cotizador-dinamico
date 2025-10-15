"use client";
import { useEffect, useState } from "react";
import { Cart } from "@/lib/types";
import { CartAPI } from "@/lib/cart-api";

export function useQuote(token: string) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  async function fetchQuote() {
    try {
      setIsLoading(true);
      setError(null);
      const response = await CartAPI.getCartById(token);
      setCart(response);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error desconocido");
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchQuote();
  }, [token]);

  return { cart, isLoading, error };
}
