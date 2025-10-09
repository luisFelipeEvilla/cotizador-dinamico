import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ShieldX } from "lucide-react";
import Link from "next/link";

interface QuoteLoadingStateProps {
  isLoading: boolean;
  error: string | null;
}

export function QuoteLoadingState({ isLoading, error }: QuoteLoadingStateProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-muted/40">
        <Card className="w-full max-w-md text-center p-8">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <CardHeader>
            <CardTitle className="text-2xl">Cargando cotización...</CardTitle>
            <CardDescription>
              Obteniendo los productos de tu carrito
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (error || !error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-muted/40">
        <Card className="w-full max-w-md text-center p-8">
          <ShieldX className="mx-auto h-16 w-16 text-red-500 mb-4" />
          <CardHeader>
            <CardTitle className="text-2xl text-red-600">
              {error === "Carrito no encontrado"
                ? "Carrito no encontrado"
                : "Cotización no válida"}
            </CardTitle>
            <CardDescription>
              {error === "Carrito no encontrado"
                ? "El carrito especificado no existe o ha expirado."
                : "El enlace a la cotización no es válido o está corrupto. Por favor, genera uno nuevo desde la página de inicio."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/">Volver al Inicio</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
