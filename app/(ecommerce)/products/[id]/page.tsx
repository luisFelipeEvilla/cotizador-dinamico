"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { ProductVariant } from "@/lib/types";
import { useProductQuery } from "@/hooks/use-products-query";
import { useActiveCategories } from "@/hooks/use-categories";

// Componentes
import { ImageGallery } from "@/components/product/product-image-gallery";
import { ProductHeader } from "@/components/product/product-header";
import { ProductPrice } from "@/components/product/product-price";
import { VariantSelector } from "@/components/variant-selector";
import { CartActions } from "@/components/cart/cart-actions";
import { ProductInfo } from "@/components/product/product-info";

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
              <ImageGallery 
                images={product.images || []} 
                productName={product.name} 
              />
            </div>

            {/* Información del producto */}
            <div className="p-6 space-y-6">
              {/* Header del producto */}
              <ProductHeader
                name={product.name}
                sku={product.sku}
                category={product.category}
                brand={product.brand}
                categoryLabel={getCategoryLabel(product.category)}
              />

              {/* Precio */}
              <ProductPrice
                currentPrice={currentVariant?.price || getMinPrice(product.variants)}
                minPrice={getMinPrice(product.variants)}
                maxPrice={getMaxPrice(product.variants)}
              />

              {/* Variantes */}
              <VariantSelector
                variants={availableVariants}
                selectedVariant={selectedVariant}
                onVariantSelect={setSelectedVariant}
              />

              {/* Cantidad y agregar al carrito */}
              <CartActions
                currentVariant={currentVariant}
                quantity={quantity}
                onQuantityChange={handleQuantityChange}
                onAddToCart={handleAddToCart}
                quantityInCart={quantityInCart}
                isFavorited={isFavorited}
                onToggleFavorite={() => setIsFavorited(!isFavorited)}
              />

              {/* Información adicional */}
              <ProductInfo
                description={product.description}
                tags={product.tags}
                availability={availableVariants.length > 0 ? "En stock" : "Sin stock"}
                category={getCategoryLabel(product.category)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}