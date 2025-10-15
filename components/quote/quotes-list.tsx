"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuotes } from "@/hooks/use-quotes";
import { Calendar, Package, DollarSign, ArrowRight, RefreshCw } from "lucide-react";
import Link from "next/link";

export function QuotesList() {
  const { quotes, isLoading, error, refetch } = useQuotes();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Cargando cotizaciones...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="p-8 text-center">
          <div className="text-red-500 mb-4">
            <Package className="h-12 w-12 mx-auto mb-2" />
            <h3 className="text-lg font-semibold">Error al cargar cotizaciones</h3>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
          <Button onClick={refetch} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Reintentar
          </Button>
        </CardContent>
      </Card>
    );
  }

  console.log(quotes);

  if (quotes.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-8 text-center">
          <div className="text-muted-foreground mb-4">
            <Package className="h-12 w-12 mx-auto mb-2" />
            <h3 className="text-lg font-semibold">No hay cotizaciones</h3>
            <p className="text-sm">Aún no se han creado cotizaciones.</p>
          </div>
          <Button onClick={refetch} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualizar
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Cotizaciones Disponibles</h2>
        <Button onClick={refetch} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualizar
        </Button>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {quotes.map((quote) => (
          <Card key={quote.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{quote.displayName}</CardTitle>
                <Badge variant="secondary">
                  {quote.totalItems} {quote.totalItems === 1 ? 'item' : 'items'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center text-sm text-muted-foreground">
                <DollarSign className="h-4 w-4 mr-2" />
                <span className="font-semibold text-lg">${quote.totalPrice.toFixed(2)}</span>
              </div>
              
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 mr-2" />
                <span>Actualizado: {quote.lastUpdated}</span>
              </div>
              
              <div className="pt-2">
                <Button asChild className="w-full">
                  <Link href={`/quote/${quote.id}`}>
                    Ver Cotización
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
