"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useQuote } from "@/hooks/use-quote";
import { useQuoteStore } from "@/stores/quote-store";
import { CLOUD_FRONT_DOMAIN } from "@/lib/config";

interface QuoteProductSelectionProps {
  token: string;
  onContinue?: (selectedProductIds: string[]) => void;
}

export function QuoteProductSelection({
  token,
  onContinue,
}: QuoteProductSelectionProps) {
  const { quote, isLoading, error } = useQuote(token);
  const { selectedProductIds, setSelectedProductIds } = useQuoteStore();

  const handleProductSelection = (productId: string) => {
    const newSelectedIds = selectedProductIds.includes(productId)
      ? selectedProductIds.filter((id) => id !== productId)
      : [...selectedProductIds, productId];
    setSelectedProductIds(newSelectedIds);
  };

  const handleSelectAll = () => {
    if (selectedProductIds.length === quote?.items.length) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(quote?.items.map((item) => item.id) || []);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground">Cargando productos...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !quote) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">
              Error al cargar productos
            </h3>
            <p className="text-muted-foreground">
              {error || "No se pudo cargar la cotización"}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const items = quote.items;
  const allSelected = selectedProductIds.length === items.length && items.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seleccionar Productos para Personalizar</CardTitle>
        <CardDescription>
          Selecciona los productos de tu cotización que deseas personalizar.
          Puedes seleccionar uno o varios productos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Seleccionar todos */}
          {items.length > 0 && (
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
              <Checkbox
                id="select-all"
                checked={allSelected}
                onCheckedChange={handleSelectAll}
              />
              <Label htmlFor="select-all" className="cursor-pointer font-medium">
                Seleccionar todos ({items.length} productos)
              </Label>
            </div>
          )}

          {/* Lista de productos */}
          <div className="space-y-2">
            {items.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No hay productos en esta cotización
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-4 p-3 rounded-md border transition-colors ${
                    selectedProductIds.includes(item.id)
                      ? "bg-primary/5 border-primary"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <Checkbox
                    id={`product-${item.id}`}
                    checked={selectedProductIds.includes(item.id)}
                    onCheckedChange={() => handleProductSelection(item.id)}
                  />
                  <Label
                    htmlFor={`product-${item.id}`}
                    className="flex-grow flex items-center gap-4 cursor-pointer"
                  >
                    <div className="relative w-16 h-16 flex-shrink-0 rounded-md overflow-hidden">
                      <Image
                        src={
                          item.imageUrl?.replace(
                            `${"https://dev-dynamic-quote-us-east-2-181276599638"}.s3.${"us-east-2"}.amazonaws.com/images`,
                            CLOUD_FRONT_DOMAIN
                          ) || "/placeholder.svg"
                        }
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{item.name}</p>
                    </div>
                  </Label>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <div className="text-sm text-muted-foreground">
          {selectedProductIds.length > 0 ? (
            <span className="font-medium text-primary">
              {selectedProductIds.length} producto
              {selectedProductIds.length !== 1 ? "s" : ""} seleccionado
              {selectedProductIds.length !== 1 ? "s" : ""}
            </span>
          ) : (
            <span>Selecciona al menos un producto para continuar</span>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

