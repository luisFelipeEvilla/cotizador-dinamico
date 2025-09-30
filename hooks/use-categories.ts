import { useState, useEffect } from 'react';

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface UseCategoriesReturn {
  categories: Category[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useCategories(options?: {
  isActive?: boolean;
  sortBy?: string;
}): UseCategoriesReturn {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (options?.isActive !== undefined) {
        params.append('isActive', options.isActive.toString());
      }
      if (options?.sortBy) {
        params.append('sortBy', options.sortBy);
      }
      
      const response = await fetch(`/api/categories?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Error al cargar las categorías');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setCategories(data.categories);
      } else {
        throw new Error(data.error || 'Error al cargar las categorías');
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [options?.isActive, options?.sortBy]);

  return {
    categories,
    loading,
    error,
    refetch: fetchCategories,
  };
}

// Hook específico para obtener categorías activas para formularios
export function useActiveCategories() {
  return useCategories({ isActive: true, sortBy: 'sortOrder' });
}
