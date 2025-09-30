"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  ShoppingCart,
  Star,
  Heart,
  Share2,
  Minus,
  Plus,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { ProductImageGallery } from "@/components/product-image-gallery";
import { useCart } from "@/contexts/cart-context";
import { Product, ProductVariant } from "@/lib/types";
import { useProductQuery, useProductsQuery } from "@/hooks/use-products-query";
import { useActiveCategories } from "@/hooks/use-categories";

export default function ProductDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  const { addItem, getItemQuantity } = useCart();
  const { categories } = useActiveCategories();

  const [selectedVariant, setSelectedVariant] = useState<number>(0);
  const [quantity, setQuantity] = useState(1);
  const [isFavorited, setIsFavorited] = useState(false);

  // Query para obtener el producto específico
  const { data: productData, isLoading, error } = useProductQuery(productId);

  const product = productData;

  const getCategoryLabel = (category: string) => {
    return categories.find((cat) => cat.name === category)?.name || category;
  };

  const getAvailableVariants = (variants: ProductVariant[]) => {
    return variants.filter((variant) => variant.isActive && variant.stock > 0);
  };

  const getMinPrice = (variants: ProductVariant[]) => {
    return Math.min(...variants.map((v) => v.price));
  };

  const getMaxPrice = (variants: ProductVariant[]) => {
    return Math.max(...variants.map((v) => v.price));
  };

  const getPriceRange = (variants: ProductVariant[]) => {
    const min = getMinPrice(variants);
    const max = getMaxPrice(variants);
    return min === max
      ? `$${min.toFixed(2)}`
      : `$${min.toFixed(2)} - $${max.toFixed(2)}`;
  };

  const handleAddToCart = () => {
    if (!product) return;

    const variant = product.variants[selectedVariant];
    if (variant && variant.isActive && variant.stock > 0) {
      addItem({
        productId: product._id,
        variantIndex: selectedVariant,
        name: product.name,
        sku: product.sku,
        size: variant.size,
        color: variant.color,
        price: variant.price,
        quantity,
        imageUrl: product.images?.[0]
          ? typeof product.images[0] === "string"
            ? product.images[0]
            : (product.images[0] as any).url
          : undefined,
        maxStock: variant.stock,
      });
    }
  };

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1 && product) {
      const variant = product.variants[selectedVariant];
      if (variant && newQuantity <= variant.stock) {
        setQuantity(newQuantity);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Cargando producto...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()} className="p-2">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Alert variant="destructive">
            <AlertDescription>
              {error instanceof Error
                ? error.message
                : "Producto no encontrado"}
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const availableVariants = getAvailableVariants(product.variants);
  const currentVariant = product.variants[selectedVariant];
  const quantityInCart = getItemQuantity(product._id, selectedVariant);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-6 px-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 mb-8 text-sm">
          <Button 
            variant="ghost" 
            onClick={() => router.back()} 
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <span className="text-gray-400">/</span>
          <Link
            href="/products"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            Productos
          </Link>
          <span className="text-gray-400">/</span>
          <span className="font-medium text-gray-900 truncate max-w-xs">
            {product.name}
          </span>
        </nav>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            {/* Galería de imágenes */}
            <div className="relative">
              {product.images && product.images.length > 0 ? (
                <div className="aspect-square relative bg-gray-100">
                  <Image
                    src={typeof product.images[0] === 'string' ? product.images[0] : (product.images[0] as any).url}
                    alt={product.name}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              ) : (
                <div className="aspect-square bg-gray-100 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-gray-400 text-2xl">📷</span>
                    </div>
                    <span className="text-gray-500 text-lg">Sin imagen disponible</span>
                  </div>
                </div>
              )}
              
              {/* Indicador de múltiples imágenes */}
              {product.images && product.images.length > 1 && (
                <div className="absolute top-4 right-4 bg-black/50 text-white px-2 py-1 rounded-full text-xs">
                  {product.images.length} fotos
                </div>
              )}
            </div>

            {/* Información del producto */}
            <div className="p-8 space-y-8">
              {/* Header del producto */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="secondary" className="px-3 py-1 text-xs font-medium">
                    {getCategoryLabel(product.category)}
                  </Badge>
                  {product.brand && (
                    <Badge variant="outline" className="px-3 py-1 text-xs font-medium">
                      {product.brand}
                    </Badge>
                  )}
                </div>
                <h1 className="text-4xl font-bold text-gray-900 mb-3 leading-tight">
                  {product.name}
                </h1>
                <p className="text-gray-500 text-sm">SKU: {product.sku}</p>
              </div>

              {/* Precio */}
              <div className="space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-bold text-gray-900">
                    ${currentVariant?.price.toFixed(2) || getMinPrice(product.variants).toFixed(2)}
                  </span>
                  {getMinPrice(product.variants) !== getMaxPrice(product.variants) && (
                    <span className="text-xl text-gray-400 line-through">
                      ${getMaxPrice(product.variants).toFixed(2)}
                    </span>
                  )}
                </div>
                {getMinPrice(product.variants) !== getMaxPrice(product.variants) && (
                  <p className="text-sm text-gray-600">
                    Precio desde ${getMinPrice(product.variants).toFixed(2)} hasta ${getMaxPrice(product.variants).toFixed(2)}
                  </p>
                )}
              </div>

              {/* Descripción */}
              {product.description && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Descripción</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Variantes */}
              {availableVariants.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Opciones disponibles</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {availableVariants.map((variant, index) => {
                      const variantIndex = product.variants.findIndex(
                        (v) => v === variant
                      );
                      const isSelected = selectedVariant === variantIndex;
                      return (
                        <button
                          key={index}
                          onClick={() => setSelectedVariant(variantIndex)}
                          className={`p-4 border-2 rounded-xl transition-all duration-200 ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50 shadow-md'
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {variant.size && (
                                <Badge variant="secondary" className="text-xs px-2 py-1">
                                  {variant.size}
                                </Badge>
                              )}
                              {variant.color && (
                                <Badge variant="outline" className="text-xs px-2 py-1">
                                  {variant.color}
                                </Badge>
                              )}
                            </div>
                            <span className="text-lg font-bold text-gray-900">
                              ${variant.price.toFixed(2)}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 text-center">
                            {variant.stock} disponibles
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Cantidad y agregar al carrito */}
              <div className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="flex items-center border border-gray-300 rounded-lg">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                      className="h-12 w-12 hover:bg-gray-100"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-16 text-center font-semibold text-lg">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={!currentVariant || quantity >= currentVariant.stock}
                      className="h-12 w-12 hover:bg-gray-100"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">
                      {currentVariant ? `${currentVariant.stock}` : "0"} disponibles
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleAddToCart}
                    disabled={!currentVariant || currentVariant.stock === 0}
                    className="flex-1 h-14 text-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    {quantityInCart > 0
                      ? `Agregado (${quantityInCart})`
                      : "Agregar al carrito"}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setIsFavorited(!isFavorited)}
                    className="h-14 w-14 border-2 hover:bg-gray-50 rounded-xl"
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        isFavorited ? "fill-red-500 text-red-500" : "text-gray-600"
                      }`}
                    />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="h-14 w-14 border-2 hover:bg-gray-50 rounded-xl"
                  >
                    <Share2 className="h-5 w-5 text-gray-600" />
                  </Button>
                </div>
              </div>

              {/* Información adicional */}
              <div className="pt-8 border-t border-gray-200 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <span className="text-sm text-gray-500 block mb-1">Disponibilidad</span>
                    <p className="font-semibold text-gray-900">
                      {availableVariants.length > 0 ? "En stock" : "Sin stock"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 block mb-1">Categoría</span>
                    <p className="font-semibold text-gray-900">
                      {getCategoryLabel(product.category)}
                    </p>
                  </div>
                </div>

                {product.tags && product.tags.length > 0 && (
                  <div>
                    <span className="text-sm text-gray-500 block mb-3">
                      Etiquetas
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {product.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs px-3 py-1">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
