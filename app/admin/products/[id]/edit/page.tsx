"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ProductForm } from "@/components/product-form";
import { ProductFormData } from "@/lib/schemas";
import { useProducts } from "@/hooks/use-products";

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
  images?: {
    id: string;
    url: string;
    key: string;
    order: number;
    isMain?: boolean;
  }[];
  tags?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  
  const [isLoadingProduct, setIsLoadingProduct] = useState(true);
  const [productData, setProductData] = useState<Product | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const { updateProduct, isLoading, error, clearError } = useProducts({
    onSuccess: () => {
      router.push("/admin/products");
    },
    onError: (error) => {
      console.error("Error updating product:", error);
    }
  });

  // Cargar datos del producto
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setIsLoadingProduct(true);
        setLoadError(null);
        
        const response = await fetch(`/api/products/${productId}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            setLoadError("Producto no encontrado");
            return;
          }
          throw new Error("Error al cargar el producto");
        }
        
        const product: Product = await response.json();
        setProductData(product);
        
      } catch (err) {
        console.error("Error fetching product:", err);
        setLoadError("Error al cargar el producto");
      } finally {
        setIsLoadingProduct(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const onSubmit = async (data: ProductFormData) => {
    try {
      await updateProduct(productId, data);
    } catch (error) {
      // Error ya manejado por el hook
    }
  };

  if (isLoadingProduct) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Cargando producto...</span>
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="p-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Alert variant="destructive">
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  if (!productData) {
    return null;
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="p-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Editar Producto</h1>
          <p className="text-muted-foreground">
            Modifica la información del producto
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <ProductForm
        onSubmit={onSubmit}
        defaultValues={{
          name: productData.name,
          description: productData.description || "",
          sku: productData.sku,
          category: productData.category,
          brand: productData.brand || "",
          variants: productData.variants.length > 0 ? productData.variants : [
            {
              size: "",
              color: "",
              price: 0,
              stock: 0,
              isActive: true,
            },
          ],
          tags: productData.tags || [],
          images: productData.images || [],
          isActive: productData.isActive,
        }}
        productId={productId}
        isSubmitting={isLoading}
        submitButtonText="Actualizar Producto"
      />
    </div>
  );
}
