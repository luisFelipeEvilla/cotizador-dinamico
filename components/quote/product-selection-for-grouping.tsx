import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import type { CartItem } from "@/lib/types";
import type { AppState } from "@/lib/quote-types";

interface ProductSelectionForGroupingProps {
  items: CartItem[];
  selectedProductIds: string[];
  groupedProductIds: string[];
  onProductSelection: (productId: string) => void;
  onStartConfiguration: () => void;
  onSetAppState: (state: AppState) => void;
}

export function ProductSelectionForGrouping({
  items,
  selectedProductIds,
  groupedProductIds,
  onProductSelection,
  onStartConfiguration,
  onSetAppState,
}: ProductSelectionForGroupingProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Paso 1: Agrupar Productos para Personalizar</CardTitle>
        <CardDescription>
          Selecciona los productos que compartirán la misma configuración.
          Puedes dejar productos sin seleccionar.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-4 p-2 rounded-md transition-colors ${
                groupedProductIds.includes(item.id)
                  ? "bg-gray-100 opacity-60"
                  : "hover:bg-gray-50"
              }`}
            >
              <Checkbox
                id={`product-${item.id}`}
                checked={selectedProductIds.includes(item.productId)}
                onCheckedChange={() => {
                  console.log("checkbox checked ", item);
                  console.log("handleProductSelection called with productId:", item.productId);
                  onProductSelection(item.productId);
                }}
              />
              <Label
                htmlFor={`product-${item.id}`}
                className={`flex-grow flex items-center gap-4 ${
                  groupedProductIds.includes(item.id)
                    ? "cursor-not-allowed"
                    : "cursor-pointer"
                }`}
              >
                <Image
                  src={item.imageUrl || "/placeholder.svg"}
                  alt={item.name}
                  width={40}
                  height={40}
                  className="rounded-md"
                />
                <span>{item.name}</span>
              </Label>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <Button onClick={() => onSetAppState("summary")}>
          Finalizar y Ver Resumen
        </Button>
        <Button
          onClick={onStartConfiguration}
          disabled={selectedProductIds.length === 0}
        >
          Configurar Selección ({selectedProductIds.length})
        </Button>
      </CardFooter>
    </Card>
  );
}
