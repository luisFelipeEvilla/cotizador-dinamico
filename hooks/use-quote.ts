"use client";
import { useEffect } from "react";
import { useQuoteStore } from "@/stores/quote-store";
import cotizadorClient from "@/services/api.service";
import socketSingleton from "@/lib/socket-singleton";
import { useSocket } from "./use-socket";
import { QuoteItem } from "@/lib/types";

export function useQuote(token: string) {
  const { quote, isLoading, error, setQuote, setLoading, setError } =
    useQuoteStore();

  const socket = useSocket();

  useEffect(() => {
    if (!token) return;
    fetchQuote(token);
    connectSocket();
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

  async function connectSocket() {
    if (!socket.socket?.connected) {
      socket.socket?.connect();
      socket.joinCart(token);
      socket.onCartUpdate((data) => {
        setQuote(data.cart);
      });
    } else {
      socket.joinCart(token);
      socket.onCartUpdate((data) => {
        setQuote(data.cart);
      });
    }
  }

  async function updateQuoteItem({
    itemId,
    quantity,
  }: {
    itemId: string;
    quantity: number;
  }) {
    try {
      if (!quote) return;

      const items = quote.items.map((item) => {
        if (item.id === itemId) {
          return { ...item, quantity };
        }
        return item;
      });

      const total = items.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );

      setQuote({ ...quote, items });

      cotizadorClient.put(`/cart/${token}`, { ...quote, items });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error desconocido");
    }
  }

  return {
    quote,
    isLoading,
    error,
    refetch: () => token && fetchQuote(token),
    clearError: () => setError(null),
    updateQuoteItem: ({
      itemId,
      quantity,
    }: {
      itemId: string;
      quantity: number;
    }) => updateQuoteItem({ itemId, quantity }),
  };
}
