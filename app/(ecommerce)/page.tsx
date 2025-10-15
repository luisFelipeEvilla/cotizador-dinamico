import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { QuotesList } from "@/components/quote/quotes-list";


export default function HomePage() {
  // Generamos la cotización aleatoria en el servidor
  // La convertimos a JSON y luego a Base64 para la URL

  const staticQuoteToken = "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8";

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Cotizador Pro</h1>
          <p className="text-lg text-muted-foreground mb-6">
            Gestiona y visualiza todas tus cotizaciones de manera eficiente
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <Button asChild size="lg">
            <Link href={`/quote/${staticQuoteToken}`}>
              Ver Cotización de Ejemplo
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>

        {/* Quotes List */}
        <QuotesList />
      </div>
    </div>
  );
}
