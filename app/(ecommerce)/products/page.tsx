"use client";

import { useState, useMemo, useCallback } from "react";
import { Filter, ShoppingCart, Grid, List, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  useProductsQuery,
  useCategoriesQuery,
} from "@/hooks/use-products-query";
import { ProductCard } from "@/components/product-card";
import { useCart } from "@/hooks/use-cart";
import { FilterSidebar } from "@/components/filter-sidebar";

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);

  const { totalItems } = useCart();

  // Parámetros para la query
  const queryParams = useMemo(
    () => ({
      search: searchTerm || undefined,
      category: categoryFilter !== "all" ? categoryFilter : undefined,
      status: "true", // Solo productos activos
      sortBy: sortBy === "newest" ? "createdAt" : sortBy.split("-")[0],
      sortOrder: sortBy.includes("desc") ? "desc" : ("asc" as "asc" | "desc"),
      minPrice: priceRange[0],
      maxPrice: priceRange[1],
    }),
    [searchTerm, categoryFilter, sortBy, priceRange]
  );

  // Query de productos con React Query
  const {
    data: productsData,
    isLoading,
    error,
    isFetching,
  } = useProductsQuery(queryParams);

  // Query de categorías
  const { data: categoriesData, isLoading: categoriesLoading } =
    useCategoriesQuery();

  const products = productsData?.products || [];
  const categories = categoriesData?.categories || [];

  const getCategoryLabel = useCallback(
    (category: string) => {
      return (
        categories.find((cat: any) => cat.name === category)?.name || category
      );
    },
    [categories]
  );

  const clearFilters = useCallback(() => {
    setSearchTerm("");
    setCategoryFilter("all");
    setSortBy("newest");
    setPriceRange([0, 1000]);
  }, []);

  const hasActiveFilters = Boolean(
    searchTerm ||
      categoryFilter !== "all" ||
      sortBy !== "newest" ||
      priceRange[0] > 0 ||
      priceRange[1] < 1000
  );

  // Calcular rango de precios dinámico basado en los productos
  const minPrice = useMemo(() => {
    if (!products.length) return 0;
    return Math.min(...products.flatMap((p) => p.variants.map((v) => v.price)));
  }, [products]);

  const maxPrice = useMemo(() => {
    if (!products.length) return 1000;
    return Math.max(...products.flatMap((p) => p.variants.map((v) => v.price)));
  }, [products]);

  // Actualizar rango de precios cuando cambien los productos
  useMemo(() => {
    if (products.length > 0) {
      const newMinPrice = Math.min(
        ...products.flatMap((p) => p.variants.map((v) => v.price))
      );
      const newMaxPrice = Math.max(
        ...products.flatMap((p) => p.variants.map((v) => v.price))
      );
      if (priceRange[0] === 0 && priceRange[1] === 1000) {
        setPriceRange([newMinPrice, newMaxPrice]);
      }
    }
  }, [products, priceRange]);

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando productos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">
            Error al cargar productos
          </h2>
          <p className="text-muted-foreground">
            No se pudieron cargar los productos. Intenta recargar la página.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-4">
      <FilterSidebar
        categories={categories}
        categoriesLoading={categoriesLoading}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        priceRange={priceRange}
        setPriceRange={setPriceRange}
        minPrice={minPrice}
        maxPrice={maxPrice}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
      />
      <div className="container mx-auto py-8">
        {/* Header */}
        <div className="text-center space-y-2 mb-8">
          <h1 className="text-4xl font-bold">Nuestros Productos</h1>
          <p className="text-muted-foreground text-lg">
            Descubre nuestra colección de productos de alta calidad
          </p>
          {totalItems > 0 && (
            <div className="flex items-center justify-center gap-2">
              <Badge variant="secondary" className="text-sm">
                {totalItems} producto{totalItems !== 1 ? "s" : ""} en tu carrito
              </Badge>
            </div>
          )}
        </div>

        {/* Layout principal con sidebar */}
        <div className="flex gap-6">
          {/* Sidebar de filtros */}

          {/* Contenido principal */}
          <div className="flex-1 min-w-0">
            {/* Barra de herramientas */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Botón de filtros móvil */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowFilters(true)}
                      className="lg:hidden"
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Filtros
                    </Button>

                    {/* Información de resultados */}
                    <div className="text-sm text-muted-foreground">
                      {isFetching
                        ? "Cargando..."
                        : `${products.length} producto${
                            products.length !== 1 ? "s" : ""
                          } encontrado${products.length !== 1 ? "s" : ""}`}
                    </div>
                  </div>

                  {/* Controles de vista */}
                  <div className="flex items-center gap-2">
                    <div className="text-sm text-muted-foreground hidden sm:block">
                      Vista: {viewMode === "grid" ? "Cuadrícula" : "Lista"}
                    </div>
                    <div className="flex border rounded-lg">
                      <Button
                        variant={viewMode === "grid" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setViewMode("grid")}
                        className="rounded-r-none"
                      >
                        <Grid className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={viewMode === "list" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setViewMode("list")}
                        className="rounded-l-none"
                      >
                        <List className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Grid de productos */}
            {products.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-2xl font-semibold mb-2">
                  No se encontraron productos
                </h2>
                <p className="text-muted-foreground mb-4">
                  {hasActiveFilters
                    ? "Intenta ajustar tus filtros de búsqueda"
                    : "No hay productos disponibles en este momento"}
                </p>
                {hasActiveFilters && (
                  <Button onClick={clearFilters} variant="outline">
                    Limpiar filtros
                  </Button>
                )}
              </div>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6"
                    : "space-y-4"
                }
              >
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    getCategoryLabel={getCategoryLabel}
                    showQuickAdd={true}
                    maxVariants={viewMode === "list" ? 1 : 3}
                    viewMode={viewMode}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
