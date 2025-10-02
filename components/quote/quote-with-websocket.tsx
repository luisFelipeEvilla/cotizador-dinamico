'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useCartWebSocket } from '@/hooks/use-cart-websocket';
import { CartWebSocketStatus } from '@/components/cart/cart-websocket-status';
import { QuoteDetails } from './quote-details';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw, ShoppingCart } from 'lucide-react';
import type { Cart } from '@/lib/types';

interface QuoteWithWebSocketProps {
  cartId: string;
  onCartUpdate?: (cart: Cart) => void;
}

export function QuoteWithWebSocket({ cartId, onCartUpdate }: QuoteWithWebSocketProps) {
  const { cart, isLoading, error, isConnected, refreshCart, updateQuantity, removeItem } = useCartWebSocket(cartId);

  // Notificar cambios del carrito al componente padre
  useEffect(() => {
    if (cart && onCartUpdate) {
      // Convertir el carrito WebSocket al formato Cart estándar
      const standardCart: Cart = {
        id: cart.id,
        userId: cart.userId || "unknown",
        items: cart.items.map(item => ({
          id: item.productId,
          productId: item.productId,
          name: "Producto",
          sku: "SKU",
          size: undefined,
          color: undefined,
          price: item.price,
          quantity: item.quantity,
          imageUrl: undefined,
          maxStock: 999
        })),
        totalItems: cart.totalItems,
        totalPrice: cart.totalPrice,
        createdAt: cart.createdAt,
        updatedAt: cart.updatedAt
      };
      
      onCartUpdate(standardCart);
    }
  }, [cart]);

  // Memoizar el total para evitar recálculos innecesarios
  const total = useMemo(() => {
    if (!cart) return 0;
    return cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cart]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Cotización en Tiempo Real</CardTitle>
            <CartWebSocketStatus />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-16 w-16 rounded-md" />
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
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Cotización en Tiempo Real</CardTitle>
            <CartWebSocketStatus />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={refreshCart} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Reintentar
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Cotización en Tiempo Real</CardTitle>
            <CartWebSocketStatus />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <ShoppingCart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">El carrito está vacío</p>
          </div>
        </CardContent>
      </Card>
    );
  }


  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl">
              Carrito #{cart.id.slice(-8)}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Cliente: {cart.userId || "Cliente"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">En Tiempo Real</Badge>
            <CartWebSocketStatus />
            <Button onClick={refreshCart} variant="ghost" size="sm">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <QuoteDetails 
          items={cart.items.map(item => ({
            id: item.productId,
            sku: "SKU",
            name: "Producto",
            price: item.price,
            size: undefined,
            color: undefined,
            quantity: item.quantity,
            imageUrl: undefined,
            substitutedFrom: undefined
          }))} 
          isEditing={true}
          onUpdate={(updatedItems) => {
            // Aquí podrías implementar la lógica para actualizar el carrito
            console.log('Items actualizados:', updatedItems);
          }}
          onDeleteItem={(itemId) => {
            // Implementar eliminación de item
            removeItem(itemId);
          }}
        />
        
        <div className="border-t pt-4 mt-4">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">Total:</span>
            <span className="text-lg font-bold">${total.toFixed(2)}</span>
          </div>
        </div>

        {!isConnected && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mt-4">
            <p className="text-sm text-yellow-800">
              Sin conexión en tiempo real. Los cambios se sincronizarán cuando se restaure la conexión.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
