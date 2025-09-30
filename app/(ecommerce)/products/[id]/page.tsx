"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  ShoppingCart, Heart,
  Share2,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  X
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { useCart } from "@/contexts/cart-context";
import { ProductVariant } from "@/lib/types";
import { useProductQuery } from "@/hooks/use-products-query";
import { useActiveCategories } from "@/hooks/use-categories";
import { CLOUD_FRONT_DOMAIN } from "@/lib/config";

export default function ProductDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  const { addItem, getItemQuantity } = useCart();
  const { categories } = useActiveCategories();

  const [selectedVariant, setSelectedVariant] = useState<number>(0);
  const [quantity, setQuantity] = useState(1);
  const [isFavorited, setIsFavorited] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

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

  const handleImageNavigation = (direction: 'prev' | 'next') => {
    if (!product?.images || product.images.length === 0) return;
    
    if (direction === 'prev') {
      setCurrentImageIndex((prev) => 
        prev === 0 ? product.images!.length - 1 : prev - 1
      );
    } else {
      setCurrentImageIndex((prev) => 
        prev === product.images!.length - 1 ? 0 : prev + 1
      );
    }
  };

  const handleImageSelect = (index: number) => {
    setCurrentImageIndex(index);
  };

  const getImageUrl = (image: any) => {
    if (typeof image === "string") return image;
    return `${CLOUD_FRONT_DOMAIN}/${image.key}`;
  };

  // Navegación con teclado
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!product?.images || product.images.length <= 1) return;
      
      if (event.key === 'ArrowLeft') {
        handleImageNavigation('prev');
      } else if (event.key === 'ArrowRight') {
        handleImageNavigation('next');
      } else if (event.key === 'Escape' && isZoomed) {
        setIsZoomed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product?.images, isZoomed]);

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
      <div className="container mx-auto py-4 px-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 mb-4 text-sm">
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

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            {/* Galería de imágenes */}
            <div className="relative">
              {product.images && product.images.length > 0 ? (
                <div className="relative group">
                  <div className="aspect-[4/3] relative bg-gray-100 overflow-hidden">
                    <Image
                      src={getImageUrl(product.images[currentImageIndex])}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-300 hover:scale-105"
                      priority
                    />
                    
                    {/* Botones de navegación */}
                    {product.images.length > 1 && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleImageNavigation('prev')}
                          className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleImageNavigation('next')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </>
                    )}

                    {/* Botón de zoom */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsZoomed(true)}
                      className="absolute top-3 right-3 bg-black/20 hover:bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </Button>

                    {/* Indicador de imagen actual */}
                    {product.images.length > 1 && (
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/50 text-white px-2 py-1 rounded-full text-xs">
                        {currentImageIndex + 1} / {product.images.length}
                      </div>
                    )}
                  </div>

                  {/* Thumbnails */}
                  {product.images.length > 1 && (
                    <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                      {product.images.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => handleImageSelect(index)}
                          className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                            index === currentImageIndex
                              ? 'border-blue-500 shadow-md'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <Image
                            src={getImageUrl(image)}
                            alt={`${product.name} - Imagen ${index + 1}`}
                            fill
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="aspect-[4/3] bg-gray-100 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-gray-400 text-xl">📷</span>
                    </div>
                    <span className="text-gray-500">Sin imagen disponible</span>
                  </div>
                </div>
              )}
            </div>

            {/* Información del producto */}
            <div className="p-6 space-y-6">
              {/* Header del producto */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="secondary" className="px-2 py-1 text-xs font-medium">
                    {getCategoryLabel(product.category)}
                  </Badge>
                  {product.brand && (
                    <Badge variant="outline" className="px-2 py-1 text-xs font-medium">
                      {product.brand}
                    </Badge>
                  )}
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2 leading-tight">
                  {product.name}
                </h1>
                <p className="text-gray-500 text-sm">SKU: {product.sku}</p>
              </div>

              {/* Precio */}
              <div className="space-y-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-gray-900">
                    ${currentVariant?.price.toFixed(2) || getMinPrice(product.variants).toFixed(2)}
                  </span>
                  {getMinPrice(product.variants) !== getMaxPrice(product.variants) && (
                    <span className="text-lg text-gray-400 line-through">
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
                  <h3 className="text-base font-semibold text-gray-900 mb-2">Descripción</h3>
                  <p className="text-gray-600 leading-relaxed text-sm">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Variantes */}
              {availableVariants.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-base font-semibold text-gray-900">Opciones disponibles</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {availableVariants.map((variant, index) => {
                      const variantIndex = product.variants.findIndex(
                        (v) => v === variant
                      );
                      const isSelected = selectedVariant === variantIndex;
                      return (
                        <button
                          key={index}
                          onClick={() => setSelectedVariant(variantIndex)}
                          className={`p-3 border-2 rounded-lg transition-all duration-200 ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50 shadow-sm'
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-1">
                              {variant.size && (
                                <Badge variant="secondary" className="text-xs px-2 py-0.5">
                                  {variant.size}
                                </Badge>
                              )}
                              {variant.color && (
                                <Badge variant="outline" className="text-xs px-2 py-0.5">
                                  {variant.color}
                                </Badge>
                              )}
                            </div>
                            <span className="text-base font-bold text-gray-900">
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
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-gray-300 rounded-lg">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                      className="h-10 w-10 hover:bg-gray-100"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-12 text-center font-semibold">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={!currentVariant || quantity >= currentVariant.stock}
                      className="h-10 w-10 hover:bg-gray-100"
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

                <div className="flex gap-2">
                  <Button
                    onClick={handleAddToCart}
                    disabled={!currentVariant || currentVariant.stock === 0}
                    className="flex-1 h-12 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {quantityInCart > 0
                      ? `Agregado (${quantityInCart})`
                      : "Agregar al carrito"}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setIsFavorited(!isFavorited)}
                    className="h-12 w-12 border-2 hover:bg-gray-50 rounded-lg"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isFavorited ? "fill-red-500 text-red-500" : "text-gray-600"
                      }`}
                    />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="h-12 w-12 border-2 hover:bg-gray-50 rounded-lg"
                  >
                    <Share2 className="h-4 w-4 text-gray-600" />
                  </Button>
                </div>
              </div>

              {/* Información adicional */}
              <div className="pt-4 border-t border-gray-200 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-gray-500 block mb-1">Disponibilidad</span>
                    <p className="font-semibold text-gray-900 text-sm">
                      {availableVariants.length > 0 ? "En stock" : "Sin stock"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 block mb-1">Categoría</span>
                    <p className="font-semibold text-gray-900 text-sm">
                      {getCategoryLabel(product.category)}
                    </p>
                  </div>
                </div>

                {product.tags && product.tags.length > 0 && (
                  <div>
                    <span className="text-xs text-gray-500 block mb-2">
                      Etiquetas
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {product.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs px-2 py-0.5">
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

      {/* Modal de zoom */}
      {isZoomed && product?.images && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-[90vh] w-full">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsZoomed(false)}
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white"
            >
              <X className="h-6 w-6" />
            </Button>
            
            <div className="relative aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden">
              <Image
                src={getImageUrl(product.images[currentImageIndex])}
                alt={product.name}
                fill
                className="object-contain"
                priority
              />
              
              {/* Navegación en el modal */}
              {product.images.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleImageNavigation('prev')}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleImageNavigation('next')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </Button>
                  
                  {/* Indicador en el modal */}
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                    {currentImageIndex + 1} / {product.images.length}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
