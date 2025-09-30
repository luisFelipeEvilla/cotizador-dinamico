"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { ProductFormData, ProductImage } from '@/lib/schemas';

// Tipos para las respuestas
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
  images?: string[];
  tags?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface ProductListResponse {
  products: Product[];
  totalProducts: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Query Keys
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductListParams) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  categories: () => ['categories'] as const,
};

// Hook para obtener lista de productos
export function useProductsQuery(params: ProductListParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => api.get<ProductListResponse>('/products', { params }),
    staleTime: 2 * 60 * 1000, // 2 minutos
    gcTime: 5 * 60 * 1000, // 5 minutos
  });
}

// Hook para obtener un producto específico
export function useProductQuery(id: string, enabled: boolean = true) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => api.get<Product>(`/products/${id}`),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear producto
export function useCreateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ProductFormData) => api.post<Product>('/products', data),
    onSuccess: () => {
      // Invalidar todas las listas de productos
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

// Hook para actualizar producto
export function useUpdateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProductFormData }) =>
      api.put<Product>(`/products/${id}`, data),
    onSuccess: (_, { id }) => {
      // Invalidar la lista de productos y el producto específico
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

// Hook para eliminar producto
export function useDeleteProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.delete(`/products/${id}`),
    onSuccess: () => {
      // Invalidar todas las listas de productos
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

// Hook para subir imagen de producto
export function useUploadProductImageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, file }: { productId: string; file: File }) => {
      const formData = new FormData();
      formData.append('file', file);
      return api.upload(`/upload/product/${productId}`, formData);
    },
    onSuccess: (_, { productId }) => {
      // Invalidar el producto específico para actualizar las imágenes
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}

// Hook para eliminar imagen de producto
export function useDeleteProductImageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, imageKey }: { productId: string; imageKey: string }) =>
      api.delete(`/upload/product/${productId}`, { params: { key: imageKey } }),
    onSuccess: (_, { productId }) => {
      // Invalidar el producto específico para actualizar las imágenes
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}

// Hook para obtener categorías
export function useCategoriesQuery() {
  return useQuery({
    queryKey: productKeys.categories(),
    queryFn: () => api.get('/categories?isActive=true&sortBy=sortOrder'),
    staleTime: 10 * 60 * 1000, // 10 minutos (las categorías cambian poco)
    gcTime: 30 * 60 * 1000, // 30 minutos
  });
}

// Hook para prefetch de productos (útil para navegación)
export function usePrefetchProduct() {
  const queryClient = useQueryClient();

  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: productKeys.detail(id),
      queryFn: () => api.get<Product>(`/products/${id}`),
      staleTime: 5 * 60 * 1000,
    });
  };
}

// Hook para optimistic updates
export function useOptimisticProductUpdate() {
  const queryClient = useQueryClient();

  return (productId: string, updatedData: Partial<Product>) => {
    // Actualizar optimísticamente el producto en el cache
    queryClient.setQueryData(productKeys.detail(productId), (oldData: Product | undefined) => {
      if (!oldData) return oldData;
      return { ...oldData, ...updatedData };
    });

    // También actualizar en las listas
    queryClient.setQueriesData(
      { queryKey: productKeys.lists() },
      (oldData: ProductListResponse | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          products: oldData.products.map(product =>
            product._id === productId ? { ...product, ...updatedData } : product
          ),
        };
      }
    );
  };
}
