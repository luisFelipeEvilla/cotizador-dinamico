"use client";
import { useEffect } from "react";
import { useQuoteStore } from "@/stores/quote-store";
import cotizadorClient from "@/services/api.service";
import socketSingleton from "@/lib/socket-singleton";
import { useSocket } from "./use-socket";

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

  return {
    quote,
    isLoading,
    error,
    refetch: () => token && fetchQuote(token),
    clearError: () => setError(null),
  };
}
