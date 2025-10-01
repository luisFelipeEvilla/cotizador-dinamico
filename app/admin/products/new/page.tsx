"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProductForm } from "@/components/product/product-form";
import { ProductFormData } from "@/lib/schemas";
import { useProducts } from "@/hooks/use-products";

export default function NewProductPage() {
  const router = useRouter();
  
  const { createProduct, isLoading, error, clearError } = useProducts({
    onSuccess: () => {
      router.push("/admin/products");
    },
    onError: (error) => {
      console.error("Error creating product:", error);
    }
  });

  const onSubmit = async (data: ProductFormData) => {
    try {
      await createProduct(data);
    } catch (error) {
      // Error ya manejado por el hook
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="p-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nuevo Producto</h1>
          <p className="text-gray-600">
            Agrega un nuevo producto al catálogo
          </p>
        </div>
      </div>

          <ProductForm
            onSubmit={onSubmit}
            isSubmitting={isLoading}
            submitButtonText="Crear Producto"
          />
    </div>
  );
}
