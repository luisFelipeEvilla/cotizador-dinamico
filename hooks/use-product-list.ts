"use client";

import { useState, useEffect, useCallback } from 'react';
import { useProducts } from './use-products';
import { api } from '@/lib/api-client';

interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface ProductListState {
  products: any[];
  totalProducts: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function useProductList(initialParams: ProductListParams = {}) {
  const [params, setParams] = useState<ProductListParams>({
    page: 1,
    limit: 10,
    search: '',
    category: 'all',
    status: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    ...initialParams,
  });

  const [state, setState] = useState<ProductListState>({
    products: [],
    totalProducts: 0,
    totalPages: 0,
    currentPage: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const { getProducts, isLoading, error } = useProducts();

  // Cargar productos
  const loadProducts = useCallback(async () => {
    try {
      const data = await api.get('/products', { params });
      setState({
        products: data.products || [],
        totalProducts: data.totalProducts || 0,
        totalPages: data.totalPages || 0,
        currentPage: data.currentPage || 1,
        hasNextPage: data.hasNextPage || false,
        hasPrevPage: data.hasPrevPage || false,
      });
    } catch (error) {
      console.error('Error loading products:', error);
    }
  }, [params]);

  // Cargar productos al montar y cuando cambien los parámetros
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Actualizar parámetros
  const updateParams = useCallback((newParams: Partial<ProductListParams>) => {
    setParams(prev => ({
      ...prev,
      ...newParams,
      // Reset page when changing filters
      page: newParams.page !== undefined ? newParams.page : 1,
    }));
  }, []);

  // Cambiar página
  const setPage = useCallback((page: number) => {
    updateParams({ page });
  }, [updateParams]);

  // Cambiar límite de elementos por página
  const setLimit = useCallback((limit: number) => {
    updateParams({ limit, page: 1 });
  }, [updateParams]);

  // Buscar productos
  const setSearch = useCallback((search: string) => {
    updateParams({ search, page: 1 });
  }, [updateParams]);

  // Filtrar por categoría
  const setCategory = useCallback((category: string) => {
    updateParams({ category, page: 1 });
  }, [updateParams]);

  // Filtrar por estado
  const setStatus = useCallback((status: string) => {
    updateParams({ status, page: 1 });
  }, [updateParams]);

  // Ordenar productos
  const setSorting = useCallback((sortBy: string, sortOrder: 'asc' | 'desc' = 'desc') => {
    updateParams({ sortBy, sortOrder, page: 1 });
  }, [updateParams]);

  // Limpiar filtros
  const clearFilters = useCallback(() => {
    setParams({
      page: 1,
      limit: 10,
      search: '',
      category: 'all',
      status: 'all',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  }, []);

  // Refrescar lista
  const refresh = useCallback(() => {
    loadProducts();
  }, [loadProducts]);

  return {
    // Estado
    ...state,
    isLoading,
    error,
    params,

    // Acciones
    setPage,
    setLimit,
    setSearch,
    setCategory,
    setStatus,
    setSorting,
    clearFilters,
    refresh,
    updateParams,
  };
}
