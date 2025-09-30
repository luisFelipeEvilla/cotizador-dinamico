import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Heart, Share2, Minus, Plus } from "lucide-react";

interface CartActionsProps {
  currentVariant: any;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onAddToCart: () => void;
  quantityInCart: number;
  isFavorited: boolean;
  onToggleFavorite: () => void;
}

export function CartActions({
  currentVariant,
  quantity,
  onQuantityChange,
  onAddToCart,
  quantityInCart,
  isFavorited,
  onToggleFavorite
}: CartActionsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center border border-gray-300 rounded-lg">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onQuantityChange(quantity - 1)}
            disabled={quantity <= 1}
            className="h-10 w-10 hover:bg-gray-100"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-12 text-center font-semibold">{quantity}</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onQuantityChange(quantity + 1)}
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
          onClick={onAddToCart}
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
          onClick={onToggleFavorite}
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
  );
}
