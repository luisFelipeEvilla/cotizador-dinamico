"use client";

import Image from "next/image";
import { Minus, Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CLOUD_FRONT_DOMAIN } from "@/lib/config";

interface QuoteProductCardProps {
  id: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  imageUrl?: string;
  customizationInfo?: string;
  pricePerUnit?: number;
  isEditing?: boolean;
  onQuantityChange?: (id: string, newQuantity: number) => void;
  onSizeChange?: (id: string, newSize: string) => void;
  onColorChange?: (id: string, newColor: string) => void;
  availableSizes?: string[];
  availableColors?: string[];
}

export function QuoteProductCard({
  id,
  name,
  price,
  quantity,
  size,
  color,
  imageUrl,
  customizationInfo,
  pricePerUnit,
  isEditing = true,
  onQuantityChange,
  onSizeChange,
  onColorChange,
  availableSizes = ["XS", "S", "M", "L", "XL", "Única"],
  availableColors = ["Negro", "Azul", "Rojo", "Blanco", "Verde"],
}: QuoteProductCardProps) {
  const handleQuantityChange = (delta: number) => {
    const newQuantity = Math.max(1, quantity + delta);
    onQuantityChange?.(id, newQuantity);
  };

  const formattedPrice = price.toLocaleString("es-CL");
  const formattedPricePerUnit = pricePerUnit?.toLocaleString("es-CL");

  return (
    <div className="flex gap-4 py-4 border-b last:border-b-0">
      {/* Product Image */}
      <div className="relative w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
        <Image
          src={
            imageUrl?.replace(
              `${"https://dev-dynamic-quote-us-east-2-181276599638"}.s3.${"us-east-2"}.amazonaws.com/images`,
              CLOUD_FRONT_DOMAIN
            ) || "/placeholder.svg"
          }
          alt={name}
          fill
          className="object-cover"
        />
      </div>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base leading-tight truncate">
              {name}
            </h3>
            {customizationInfo && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {customizationInfo}
              </p>
            )}
          </div>
          <div className="text-right flex-shrink-0">
            <p className="font-bold text-base">${formattedPrice}</p>
            {pricePerUnit && (
              <p className="text-xs text-muted-foreground">
                ${formattedPricePerUnit} c/u
              </p>
            )}
          </div>
        </div>

        {/* Size and Quantity Controls */}
        <div className="flex items-center gap-2 mt-3">
          {/* Size Selector */}
          {size && (
            <Select
              value={size}
              onValueChange={(value) => onSizeChange?.(id, value)}
              disabled={!isEditing}
            >
              <SelectTrigger className="w-20 h-8 text-sm">
                <SelectValue placeholder="Talla" />
              </SelectTrigger>
              <SelectContent>
                {availableSizes.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Quantity Controls */}
          {isEditing ? (
            <div className="flex items-center border rounded-md">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-none"
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="px-3 text-sm font-medium min-w-[2rem] text-center">
                {quantity}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-none"
                onClick={() => handleQuantityChange(1)}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <span className="px-3 py-1 text-sm">Cantidad: {quantity}</span>
          )}
        </div>
      </div>
    </div>
  );
}

