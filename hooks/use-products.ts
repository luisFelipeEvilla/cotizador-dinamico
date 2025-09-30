"use client";

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ProductFormData, ProductImage } from '@/lib/schemas';
import { api } from '@/lib/api-client';

interface Product {
  _id: string;
  name: string;
  description?: string;
  sku: string;
  category: string;
  brand?: string;
  variants: {
    size?: string;
    color?: string;
    price: number;
    stock: number;
    isActive: boolean;
  }[];
  images?: ProductImage[];
  tags?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UseProductsOptions {
  onSuccess?: (message?: string) => void;
  onError?: (error: string) => void;
  redirectOnSuccess?: string;
}

export function useProducts(options: UseProductsOptions = {}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { onSuccess, onError, redirectOnSuccess } = options;

  // Crear producto
  const createProduct = useCallback(async (data: ProductFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await api.post<Product>('/products', data);
      
      onSuccess?.('Producto creado exitosamente');
      
      if (redirectOnSuccess) {
        router.push(redirectOnSuccess);
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear el producto';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onSuccess, onError, redirectOnSuccess, router]);

  // Actualizar producto
  const updateProduct = useCallback(async (productId: string, data: ProductFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await api.put<Product>(`/products/${productId}`, data);
      
      onSuccess?.('Producto actualizado exitosamente');
      
      if (redirectOnSuccess) {
        router.push(redirectOnSuccess);
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar el producto';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onSuccess, onError, redirectOnSuccess, router]);

  // Eliminar producto
  const deleteProduct = useCallback(async (productId: string) => {
    try {
      setIsLoading(true);
      setError(null);

      await api.delete(`/products/${productId}`);
      
      onSuccess?.('Producto eliminado exitosamente');
      
      if (redirectOnSuccess) {
        router.push(redirectOnSuccess);
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar el producto';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onSuccess, onError, redirectOnSuccess, router]);

  // Obtener producto por ID
  const getProduct = useCallback(async (productId: string): Promise<Product> => {
    try {
      setIsLoading(true);
      setError(null);

      const product = await api.get<Product>(`/products/${productId}`);
      return product;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar el producto';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  // Obtener lista de productos
  const getProducts = useCallback(async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    try {
      setIsLoading(true);
      setError(null);

      const data = await api.get('/products', { params });
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar los productos';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  // Subir imagen de producto
  const uploadProductImage = useCallback(async (productId: string, file: File) => {
    try {
      setIsLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append('file', file);

      const result = await api.upload(`/upload/product/${productId}`, formData);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al subir la imagen';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  // Eliminar imagen de producto
  const deleteProductImage = useCallback(async (productId: string, imageKey: string) => {
    try {
      setIsLoading(true);
      setError(null);

      await api.delete(`/upload/product/${productId}`, { 
        params: { key: imageKey } 
      });

      onSuccess?.('Imagen eliminada exitosamente');
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar la imagen';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onSuccess, onError]);

  // Limpiar error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Resetear estado
  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
  }, []);

  return {
    // Estado
    isLoading,
    error,
    
    // Acciones CRUD
    createProduct,
    updateProduct,
    deleteProduct,
    getProduct,
    getProducts,
    
    // Acciones de imágenes
    uploadProductImage,
    deleteProductImage,
    
    // Utilidades
    clearError,
    reset,
  };
}
