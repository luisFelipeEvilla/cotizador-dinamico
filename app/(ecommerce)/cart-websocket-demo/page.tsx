'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CartWithWebSocket } from '@/components/cart/cart-with-websocket';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CartWebSocketDemoPage() {
  const [cartId, setCartId] = useState('');

  return (
    <div className="container mx-auto py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Demo Carrito con WebSocket</h1>
          <Link href="/cart">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al Carrito Normal
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Configuración */}
          <Card>
            <CardHeader>
              <CardTitle>Configuración</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="cartId">ID del Carrito</Label>
                <Input
                  id="cartId"
                  value={cartId}
                  onChange={(e) => setCartId(e.target.value)}
                  placeholder="Ingresa el ID del carrito"
                />
              </div>
              
              <div className="text-sm text-muted-foreground">
                <p>Para probar esta funcionalidad:</p>
                <ol className="list-decimal list-inside space-y-1 mt-2">
                  <li>Ingresa un ID de carrito válido</li>
                  <li>Abre otra pestaña con el mismo carrito</li>
                  <li>Realiza cambios en una pestaña</li>
                  <li>Observa cómo se actualiza en tiempo real en la otra pestaña</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          {/* Carrito con WebSocket */}
          <Card>
            <CardHeader>
              <CardTitle>Carrito en Tiempo Real</CardTitle>
            </CardHeader>
            <CardContent>
              {cartId ? (
                <CartWithWebSocket cartId={cartId} />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Ingresa un ID de carrito para comenzar</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Instrucciones */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Instrucciones de Uso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">¿Cómo funciona?</h3>
                <p className="text-sm text-muted-foreground">
                  Este componente utiliza WebSockets para sincronizar cambios del carrito en tiempo real 
                  entre múltiples pestañas o dispositivos.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">Características:</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Actualizaciones en tiempo real via WebSocket</li>
                  <li>Indicador de estado de conexión</li>
                  <li>Sincronización automática entre pestañas</li>
                  <li>Manejo de errores y reconexión automática</li>
                  <li>Interfaz optimista para mejor UX</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Para probar:</h3>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Obtén un ID de carrito válido desde tu carrito normal</li>
                  <li>Ingresa ese ID en el campo de arriba</li>
                  <li>Abre esta misma página en otra pestaña</li>
                  <li>Realiza cambios en el carrito en una pestaña</li>
                  <li>Observa cómo se actualiza automáticamente en la otra pestaña</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
