"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/use-cart";
import { Product } from "@/lib/types";
import { CLOUD_FRONT_DOMAIN } from "@/lib/config";

interface ProductCardProps {
  product: Product;
  getCategoryLabel: (category: string) => string;
  showQuickAdd?: boolean;
  viewMode?: "grid" | "list";
}

export function ProductCard({
  product,
  getCategoryLabel,
  showQuickAdd = true,
  viewMode = "grid",
}: ProductCardProps) {
  const { addItem, getItemQuantity, isLoading, error } = useCart();

  const hasStock = product.stock > 0 && product.isActive;

  const handleAddToCart = async (product: Product) => {
    if (product.isActive && product.stock > 0 && !isLoading) {
      try {
        await addItem({
          productId: product._id,
          name: product.name,
          sku: product.sku,
          size: product.size,
          color: product.color,
          price: product.price,
          quantity: 1,
          imageUrl: product.images?.[0]
            ? typeof product.images[0] === "string"
              ? product.images[0]
              : (product.images[0] as any).url
            : undefined,
          maxStock: product.stock,
        });
      } catch (error) {
        console.error('Error al agregar al carrito:', error);
      }
    }
  };

  const getProductDisplayInfo = () => {
    const sizeColor = [product.size, product.color]
      .filter(val => val && val !== "none")
      .join(' - ');
    return {
      sizeColor: sizeColor || 'Sin especificar',
      price: `$${product.price.toFixed(2)}`
    };
  };

  const displayInfo = getProductDisplayInfo();
  const quantityInCart = getItemQuantity(product._id);

  if (viewMode === "list") {
    return (
      <Link href={`/products/${product._id}`}>
        <Card className="group hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex gap-3 p-3">
            {/* Imagen */}
            <div className="relative w-16 h-16 flex-shrink-0 overflow-hidden rounded-lg">
              {product.images && product.images.length > 0 ? (
                <Image
                  src={`${CLOUD_FRONT_DOMAIN}/${(product.images[0] as any).key}`}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="h-full w-full bg-muted flex items-center justify-center">
                  <span className="text-muted-foreground text-xs">Sin imagen</span>
                </div>
              )}

              {!hasStock && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Badge variant="secondary" className="text-xs">
                    Sin Stock
                  </Badge>
                </div>
              )}
            </div>

            {/* Contenido */}
            <div className="flex-1 min-w-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {getCategoryLabel(product.category)}
                  </Badge>
                  {product.brand && (
                    <Badge variant="outline" className="text-xs">
                      {product.brand}
                    </Badge>
                  )}
                </div>
                
                <h3 className="font-semibold text-sm line-clamp-1">
                  {product.name}
                </h3>
                
                {product.description && (
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {product.description}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-lg font-bold text-primary">
                      {displayInfo.price}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      SKU: {product.sku}
                    </p>
                    {displayInfo.sizeColor !== 'Sin especificar' && (
                      <p className="text-xs text-muted-foreground">
                        {displayInfo.sizeColor}
                      </p>
                    )}
                  </div>

                  {showQuickAdd && hasStock && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleAddToCart(product);
                        }}
                        disabled={quantityInCart >= product.stock}
                        className="h-7 px-2 text-xs"
                      >
                        <ShoppingCart className="h-3 w-3 mr-1" />
                        {quantityInCart > 0
                          ? `${quantityInCart}`
                          : "Agregar"}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/products/${product._id}`} className="w-fit">
      <Card className="group hover:shadow-lg transition-shadow cursor-pointer w-48 sm:w-52 md:w-56 lg:w-60 xl:w-64">
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-lg">
          {product.images && product.images.length > 0 ? (
            <Image
              src={`${CLOUD_FRONT_DOMAIN}/${(product.images[0] as any).key}`}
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

        <CardContent className="p-3 space-y-2">
          <div className="space-y-1">
            <Badge variant="secondary" className="text-xs">
              {getCategoryLabel(product.category)}
            </Badge>
            <h3 className="font-semibold text-sm line-clamp-2">
              {product.name}
            </h3>
            {product.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {product.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-lg font-bold text-primary">
                {displayInfo.price}
              </p>
              <p className="text-xs text-muted-foreground">
                SKU: {product.sku}
              </p>
              {displayInfo.sizeColor !== 'Sin especificar' && (
                <p className="text-xs text-muted-foreground">
                  {displayInfo.sizeColor}
                </p>
              )}
            </div>
          </div>

          {showQuickAdd && (
            <div className="space-y-1">
              {hasStock ? (
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleAddToCart(product);
                  }}
                  disabled={quantityInCart >= product.stock || isLoading}
                  className="w-full h-7 text-xs"
                >
                  <ShoppingCart className="h-3 w-3 mr-1" />
                  {isLoading
                    ? "Agregando..."
                    : quantityInCart > 0
                    ? `${quantityInCart} en carrito`
                    : "Agregar al carrito"}
                </Button>
              ) : (
                <Button disabled className="w-full h-7 text-xs">
                  Sin Stock
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
