"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ShoppingCart, Star, Package, Truck, Shield } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/contexts/cart-context";
import { Product, ProductVariant } from "@/lib/types";

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<number>(0);
  const [quantity, setQuantity] = useState(1);
  const { addItem, getItemQuantity } = useCart();

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/products/${productId}`);
      const data = await response.json();
      setProduct(data.product);
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (product && product.variants[selectedVariant]) {
      const variant = product.variants[selectedVariant];
      if (variant.isActive && variant.stock > 0) {
        addItem({
          productId: product._id,
          variantIndex: selectedVariant,
          name: product.name,
          sku: product.sku,
          size: variant.size,
          color: variant.color,
          price: variant.price,
          quantity,
          imageUrl: product.images?.[0],
          maxStock: variant.stock,
        });
      }
    }
  };

  const getAvailableVariants = (variants: ProductVariant[]) => {
    return variants.filter(variant => variant.isActive && variant.stock > 0);
  };

  const getCategoryLabel = (category: string) => {
    const categories = [
      { value: "camisetas", label: "Camisetas" },
      { value: "pantalones", label: "Pantalones" },
      { value: "zapatos", label: "Zapatos" },
      { value: "accesorios", label: "Accesorios" },
      { value: "sudaderas", label: "Sudaderas" },
      { value: "chaquetas", label: "Chaquetas" },
      { value: "otros", label: "Otros" },
    ];
    return categories.find((cat) => cat.value === category)?.label || category;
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

  if (!product) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Package className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Producto no encontrado</h1>
          <p className="text-muted-foreground mb-6">
            El producto que buscas no existe o ha sido eliminado
          </p>
          <Link href="/products">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver a Productos
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const availableVariants = getAvailableVariants(product.variants);
  const currentVariant = product.variants[selectedVariant];
  const quantityInCart = getItemQuantity(product._id, selectedVariant);

  return (
    <div className="container mx-auto py-8">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/products" className="hover:text-primary">
            Productos
          </Link>
          <span>/</span>
          <span>{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Imágenes del producto */}
          <div className="space-y-4">
            <div className="aspect-square relative overflow-hidden rounded-lg border">
              {product.images && product.images.length > 0 ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full bg-muted flex items-center justify-center">
                  <span className="text-muted-foreground">Sin imagen</span>
                </div>
              )}
            </div>

            {/* Galería de imágenes adicionales */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.slice(1, 5).map((image, index) => (
                  <div key={index} className="aspect-square relative overflow-hidden rounded border">
                    <Image
                      src={image}
                      alt={`${product.name} ${index + 2}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Información del producto */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">
                  {getCategoryLabel(product.category)}
                </Badge>
                {product.brand && (
                  <Badge variant="outline">
                    {product.brand}
                  </Badge>
                )}
              </div>
              
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
              <p className="text-sm text-muted-foreground mb-4">
                SKU: {product.sku}
              </p>
              
              {product.description && (
                <p className="text-muted-foreground mb-4">
                  {product.description}
                </p>
              )}
            </div>

            <Separator />

            {/* Variantes disponibles */}
            {availableVariants.length > 0 ? (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Opciones disponibles</h3>
                
                <div className="space-y-3">
                  {availableVariants.map((variant, index) => {
                    const variantIndex = product.variants.findIndex(v => v === variant);
                    const isSelected = variantIndex === selectedVariant;
                    
                    return (
                      <Card 
                        key={index} 
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'ring-2 ring-primary' : 'hover:bg-muted/50'
                        }`}
                        onClick={() => setSelectedVariant(variantIndex)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {variant.size && (
                                <Badge variant="outline">
                                  Talla: {variant.size}
                                </Badge>
                              )}
                              {variant.color && (
                                <Badge variant="outline">
                                  Color: {variant.color}
                                </Badge>
                              )}
                              <span className="font-semibold text-lg">
                                ${variant.price.toFixed(2)}
                              </span>
                            </div>
                            
                            <div className="text-sm text-muted-foreground">
                              Stock: {variant.stock}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Selector de cantidad y botón de agregar */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium">Cantidad:</label>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                      >
                        -
                      </Button>
                      <span className="w-12 text-center">{quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.min(currentVariant?.stock || 1, quantity + 1))}
                        disabled={quantity >= (currentVariant?.stock || 1)}
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  <Button
                    onClick={handleAddToCart}
                    disabled={!currentVariant || currentVariant.stock === 0}
                    className="w-full"
                    size="lg"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    {quantityInCart > 0 
                      ? `Agregar al carrito (${quantityInCart} en carrito)`
                      : 'Agregar al carrito'
                    }
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Este producto no tiene variantes disponibles</p>
              </div>
            )}

            <Separator />

            {/* Características del producto */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Características</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Truck className="h-4 w-4 text-primary" />
                  <span>Envío gratis</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Garantía</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 text-primary" />
                  <span>Calidad premium</span>
                </div>
              </div>
            </div>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Etiquetas:</h4>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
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
  );
}
