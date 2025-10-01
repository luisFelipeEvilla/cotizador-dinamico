"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, ExternalLink, Check } from "lucide-react";
import { useCart } from "@/hooks/use-cart";

interface GenerateQuoteLinkProps {
  onQuoteGenerated?: (quoteUrl: string) => void;
}

export function GenerateQuoteLink({ onQuoteGenerated }: GenerateQuoteLinkProps) {
  const { items, totalItems, totalPrice } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [quoteUrl, setQuoteUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerateQuote = async () => {
    if (items.length === 0) {
      alert("El carrito está vacío. Agrega productos antes de generar una cotización.");
      return;
    }

    try {
      // Crear un carrito temporal para la cotización
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items,
          isQuote: true, // Marcar como cotización
        }),
      });

      if (!response.ok) {
        throw new Error('Error al crear la cotización');
      }

      const cartData = await response.json();
      const quoteUrl = `/quote/${cartData.id}`;
      setQuoteUrl(quoteUrl);
      
      if (onQuoteGenerated) {
        onQuoteGenerated(quoteUrl);
      }
    } catch (error) {
      console.error('Error al generar cotización:', error);
      alert('Error al generar la cotización. Intenta nuevamente.');
    }
  };

  const handleCopyUrl = async () => {
    if (quoteUrl) {
      await navigator.clipboard.writeText(`${window.location.origin}${quoteUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenQuote = () => {
    if (quoteUrl) {
      window.open(quoteUrl, '_blank');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generar Cotización</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="customerName">Nombre del Cliente (Opcional)</Label>
          <Input
            id="customerName"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Ej: Juan Pérez"
          />
        </div>

        <div className="text-sm text-muted-foreground">
          <p>Productos en el carrito: {totalItems}</p>
          <p>Total: ${totalPrice.toLocaleString("es-CL")}</p>
        </div>

        <Button 
          onClick={handleGenerateQuote}
          disabled={items.length === 0}
          className="w-full"
        >
          Generar Enlace de Cotización
        </Button>

        {quoteUrl && (
          <div className="space-y-2">
            <Label>Enlace de Cotización:</Label>
            <div className="flex gap-2">
              <Input
                value={`${typeof window !== 'undefined' ? window.location.origin : ''}${quoteUrl}`}
                readOnly
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopyUrl}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleOpenQuote}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
            {copied && (
              <p className="text-sm text-green-600">¡Enlace copiado al portapapeles!</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
