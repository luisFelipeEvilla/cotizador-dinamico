import { useState, useEffect } from 'react';

interface QuoteSummary {
  id: string;
  userId: string;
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
      
      const response = await fetch('/api/cart/all');
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('No autorizado');
        }
        throw new Error('Error al obtener cotizaciones');
      }
      
      const data = await response.json();
      setQuotes(data.quotes || []);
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
