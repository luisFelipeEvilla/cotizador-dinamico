"use client";

import { QuoteProductCard } from "./quote-product-card";
import { QuoteItem } from "@/lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface QuoteSummaryCardProps {
  quoteNumber?: string;
  items: QuoteItem[];
  total: number;
  isEditing?: boolean;
  onQuantityChange?: (id: string, newQuantity: number) => void;
  onSizeChange?: (id: string, newSize: string) => void;
  onColorChange?: (id: string, newColor: string) => void;
}

export function QuoteSummaryCard({
  quoteNumber,
  items,
  total,
  isEditing = true,
  onQuantityChange,
  onSizeChange,
  onColorChange,
}: QuoteSummaryCardProps) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Resumen de tu Cotización</h2>
          <p className="text-lg font-bold text-primary">
            Total: ${total.toLocaleString("es-CL")}
          </p>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="divide-y">
          {items.map((item) => (
            <QuoteProductCard
              key={item.id}
              id={item.id}
              name={item.name}
              price={item.price * item.quantity}
              quantity={item.quantity}
              size={item.size}
              color={item.color}
              imageUrl={item.imageUrl}
              customizationInfo={
                item.customizationValues
                  ? `${Object.keys(item.customizationValues).length} personalizaciones`
                  : undefined
              }
              pricePerUnit={item.price}
              isEditing={isEditing}
              onQuantityChange={onQuantityChange}
              onSizeChange={onSizeChange}
              onColorChange={onColorChange}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

