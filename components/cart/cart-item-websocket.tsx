'use client';

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { CartItem as CartItemType } from "@/lib/types";
import { CLOUD_FRONT_DOMAIN } from "@/lib/config";
import { useState } from "react";

interface CartItemWebSocketProps {
  item: CartItemType;
  onUpdateQuantity: (productId: string, quantity: number) => Promise<void>;
  onRemoveItem: (productId: string) => Promise<void>;
}

export function CartItemWebSocket({ 
  item, 
  onUpdateQuantity, 
  onRemoveItem 
}: CartItemWebSocketProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity <= 0) {
      await handleRemoveItem();
    } else {
      await handleUpdateQuantity(newQuantity);
    }
  };

  const handleUpdateQuantity = async (quantity: number) => {
    setIsLoading(true);
    try {
      await onUpdateQuantity(item.productId, quantity);
    } catch (error) {
      console.error('Error al actualizar cantidad:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveItem = async () => {
    setIsLoading(true);
    try {
      await onRemoveItem(item.productId);
    } catch (error) {
      console.error('Error al eliminar item:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center space-x-4 border-b py-4">
      <div className="relative h-20 w-20 flex-shrink-0">
        {item.imageUrl ? (
          <Image
            src={`${CLOUD_FRONT_DOMAIN}/${item.imageUrl}`}
            alt={item.name}
            fill
            className="rounded-md object-cover"
          />
        ) : (
          <div className="h-full w-full rounded-md bg-muted flex items-center justify-center">
            <span className="text-muted-foreground text-xs">Sin imagen</span>
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-medium text-gray-900 truncate">
          {item.name}
        </h3>
        <p className="text-sm text-gray-500">
          SKU: {item.sku}
        </p>
        {item.size && (
          <p className="text-sm text-gray-500">
            Talla: {item.size}
          </p>
        )}
        {item.color && (
          <p className="text-sm text-gray-500">
            Color: {item.color}
          </p>
        )}
        <p className="text-sm font-medium text-gray-900">
          ${item.price.toFixed(2)}
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuantityChange(item.quantity - 1)}
          disabled={item.quantity <= 1 || isLoading}
        >
          <Minus className="h-4 w-4" />
        </Button>
        
        <span className="w-8 text-center text-sm font-medium">
          {item.quantity}
        </span>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuantityChange(item.quantity + 1)}
          disabled={item.quantity >= item.maxStock || isLoading}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="text-right">
        <p className="text-sm font-medium text-gray-900">
          ${(item.price * item.quantity).toFixed(2)}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRemoveItem}
          disabled={isLoading}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
