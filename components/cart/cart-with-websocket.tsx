'use client';

import { useEffect, useState } from 'react';
import { useCartWebSocket } from '@/hooks/use-cart-websocket';
import { CartWebSocketStatus } from './cart-websocket-status';
import { CartItemWebSocket } from './cart-item-websocket';
import { Button } from '@/components/ui/button';
import { ShoppingCart, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface CartWithWebSocketProps {
  cartId: string;
}

export function CartWithWebSocket({ cartId }: CartWithWebSocketProps) {
  const { cart, isLoading, error, isConnected, refreshCart, updateQuantity, removeItem } = useCartWebSocket(cartId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Carrito</h2>
          <CartWebSocketStatus />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center space-x-4 border-b py-4">
              <Skeleton className="h-20 w-20 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Carrito</h2>
          <CartWebSocketStatus />
        </div>
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={refreshCart} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Carrito</h2>
          <CartWebSocketStatus />
        </div>
        <div className="text-center py-8">
          <ShoppingCart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">Tu carrito está vacío</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Carrito ({cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'})
        </h2>
        <div className="flex items-center gap-2">
          <CartWebSocketStatus />
          <Button onClick={refreshCart} variant="ghost" size="sm">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {cart.items.map((item) => (
          <CartItemWebSocket 
            key={item.productId} 
            item={item} 
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeItem}
          />
        ))}
      </div>

      <div className="border-t pt-4">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold">Total:</span>
          <span className="text-lg font-bold">${cart.totalPrice.toFixed(2)}</span>
        </div>
      </div>

      {!isConnected && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
          <p className="text-sm text-yellow-800">
            Sin conexión en tiempo real. Los cambios se sincronizarán cuando se restaure la conexión.
          </p>
        </div>
      )}
    </div>
  );
}
