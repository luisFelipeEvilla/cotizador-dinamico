import { useState, useEffect } from 'react';
import { CartAPI } from '@/lib/cart-api';

interface QuoteSummary {
  id: string;
  totalItems: number;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
  displayName: string;
  lastUpdated: string;
}

interface UseQuotesReturn {
  quotes: QuoteSummary[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useQuotes(): UseQuotesReturn {
  const [quotes, setQuotes] = useState<QuoteSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuotes = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await CartAPI.getAllCarts();
      setQuotes(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setQuotes([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  return {
    quotes,
    isLoading,
    error,
    refetch: fetchQuotes,
  };
}
