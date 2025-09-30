"use client";

import { useState, useMemo } from "react";
import { Search, Filter, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProductsQuery, useCategoriesQuery } from "@/hooks/use-products-query";
import { ProductCard } from "@/components/product-card";

const sortOptions = [
  { value: "name-asc", label: "Nombre A-Z" },
  { value: "name-desc", label: "Nombre Z-A" },
  { value: "price-asc", label: "Precio: Menor a Mayor" },
  { value: "price-desc", label: "Precio: Mayor a Menor" },
  { value: "newest", label: "Más recientes" },
];

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Parámetros para la query
  const queryParams = useMemo(() => ({
    search: searchTerm || undefined,
    category: categoryFilter !== "all" ? categoryFilter : undefined,
    status: "true", // Solo productos activos
    sortBy: sortBy === "newest" ? "createdAt" : sortBy.split("-")[0],
    sortOrder: sortBy.includes("desc") ? "desc" : "asc" as "asc" | "desc",
  }), [searchTerm, categoryFilter, sortBy]);

  // Query de productos con React Query
  const { 
    data: productsData, 
    isLoading, 
    error,
    isFetching 
  } = useProductsQuery(queryParams);

  // Query de categorías
  const { 
    data: categoriesData, 
    isLoading: categoriesLoading 
  } = useCategoriesQuery();

  const products = productsData?.products || [];
  const categories = categoriesData?.categories || [];

  const getCategoryLabel = (category: string) => {
    return categories.find((cat: any) => cat.name === category)?.name || category;
  };


  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Error al cargar productos</h2>
          <p className="text-muted-foreground">
            No se pudieron cargar los productos. Intenta recargar la página.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold">Nuestros Productos</h1>
        <p className="text-muted-foreground text-lg">
          Descubre nuestra colección de productos de alta calidad
        </p>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros y Ordenamiento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {categoriesLoading ? (
                  <SelectItem value="loading" disabled>
                    Cargando categorías...
                  </SelectItem>
                ) : (
                  categories.map((category: any) => (
                    <SelectItem key={category.slug} value={category.name}>
                      {category.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setCategoryFilter("all");
                setSortBy("newest");
              }}
              disabled={isFetching}
            >
              {isFetching ? "Cargando..." : "Limpiar Filtros"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Grid de productos */}
      {products.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingCart className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-semibold mb-2">No se encontraron productos</h2>
          <p className="text-muted-foreground">
            Intenta ajustar tus filtros de búsqueda
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              getCategoryLabel={getCategoryLabel}
              showQuickAdd={true}
              maxVariants={3}
            />
          ))}
        </div>
      )}
    </div>
  );
}
