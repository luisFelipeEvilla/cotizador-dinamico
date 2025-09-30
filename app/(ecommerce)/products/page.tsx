"use client";

import { useState, useEffect } from "react";
import { Search, Filter, ShoppingCart, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart } from "@/contexts/cart-context";
import { Product, ProductVariant } from "@/lib/types";
import { useActiveCategories } from "@/hooks/use-categories";

const sortOptions = [
  { value: "name-asc", label: "Nombre A-Z" },
  { value: "name-desc", label: "Nombre Z-A" },
  { value: "price-asc", label: "Precio: Menor a Mayor" },
  { value: "price-desc", label: "Precio: Mayor a Menor" },
  { value: "newest", label: "Más recientes" },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const { addItem, getItemQuantity } = useCart();
  const { categories, loading: categoriesLoading } = useActiveCategories();

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, categoryFilter, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (categoryFilter && categoryFilter !== "all") params.append("category", categoryFilter);
      params.append("isActive", "true"); // Solo productos activos

      const response = await fetch(`/api/products?${params.toString()}`);
      const data = await response.json();
      let fetchedProducts = data.products || [];

      // Aplicar ordenamiento
      fetchedProducts = sortProducts(fetchedProducts, sortBy);
      
      setProducts(fetchedProducts);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const sortProducts = (products: Product[], sortBy: string) => {
    return [...products].sort((a, b) => {
      switch (sortBy) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "price-asc":
          return getMinPrice(a.variants) - getMinPrice(b.variants);
        case "price-desc":
          return getMinPrice(b.variants) - getMinPrice(a.variants);
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });
  };

  const getMinPrice = (variants: ProductVariant[]) => {
    return Math.min(...variants.map(v => v.price));
  };

  const getPriceRange = (variants: ProductVariant[]) => {
    const prices = variants.map((variant) => variant.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max ? `$${min.toFixed(2)}` : `$${min.toFixed(2)} - $${max.toFixed(2)}`;
  };

  const getCategoryLabel = (category: string) => {
    return categories.find((cat) => cat.name === category)?.name || category;
  };

  const handleAddToCart = (product: Product, variantIndex: number) => {
    const variant = product.variants[variantIndex];
    if (variant && variant.isActive && variant.stock > 0) {
      addItem({
        productId: product._id,
        variantIndex,
        name: product.name,
        sku: product.sku,
        size: variant.size,
        color: variant.color,
        price: variant.price,
        quantity: 1,
        imageUrl: product.images?.[0],
        maxStock: variant.stock,
      });
    }
  };

  const getAvailableVariants = (variants: ProductVariant[]) => {
    return variants.filter(variant => variant.isActive && variant.stock > 0);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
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
                  categories.map((category) => (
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
            >
              Limpiar Filtros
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
          {products.map((product) => {
            const availableVariants = getAvailableVariants(product.variants);
            const minPrice = getMinPrice(product.variants);
            const hasStock = availableVariants.length > 0;

            return (
              <Card key={product._id} className="group hover:shadow-lg transition-shadow">
                <div className="relative aspect-square overflow-hidden rounded-t-lg">
                  {product.images && product.images.length > 0 ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="h-full w-full bg-muted flex items-center justify-center">
                      <span className="text-muted-foreground">Sin imagen</span>
                    </div>
                  )}
                  
                  {!hasStock && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Badge variant="secondary" className="text-sm">
                        Sin Stock
                      </Badge>
                    </div>
                  )}
                </div>

                <CardContent className="p-4 space-y-3">
                  <div className="space-y-1">
                    <Badge variant="secondary" className="text-xs">
                      {getCategoryLabel(product.category)}
                    </Badge>
                    <h3 className="font-semibold text-lg line-clamp-2">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {product.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-2xl font-bold text-primary">
                        {getPriceRange(product.variants)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        SKU: {product.sku}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {availableVariants.length > 0 ? (
                      <div className="space-y-2">
                        {availableVariants.slice(0, 3).map((variant, index) => {
                          const variantIndex = product.variants.findIndex(v => v === variant);
                          const quantityInCart = getItemQuantity(product._id, variantIndex);
                          
                          return (
                            <div key={index} className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-2">
                                {variant.size && (
                                  <Badge variant="outline" className="text-xs">
                                    {variant.size}
                                  </Badge>
                                )}
                                {variant.color && (
                                  <Badge variant="outline" className="text-xs">
                                    {variant.color}
                                  </Badge>
                                )}
                                <span className="font-medium">${variant.price.toFixed(2)}</span>
                              </div>
                              
                              <Button
                                size="sm"
                                onClick={() => handleAddToCart(product, variantIndex)}
                                disabled={quantityInCart >= variant.stock}
                                className="h-8 px-3"
                              >
                                <ShoppingCart className="h-3 w-3 mr-1" />
                                {quantityInCart > 0 ? `${quantityInCart}` : 'Agregar'}
                              </Button>
                            </div>
                          );
                        })}
                        
                        {availableVariants.length > 3 && (
                          <Link href={`/products/${product._id}`}>
                            <Button variant="outline" size="sm" className="w-full">
                              Ver más opciones
                            </Button>
                          </Link>
                        )}
                      </div>
                    ) : (
                      <Button disabled className="w-full">
                        Sin Stock
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
