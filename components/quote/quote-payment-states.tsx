import { Button } from "@/components/ui/button";
import { CheckCircle2, Download, Clock } from "lucide-react";
import { QuoteDetails } from "@/components/quote/quote-details";
import { FinalCustomizationDetails } from "@/components/final-customization-details";
import { SatisfactionSurvey } from "@/components/satisfaction-survey";
import type { CartItem, CustomizationGroup } from "@/lib/types";

interface QuotePaymentStatesProps {
  appState: string;
  total: number;
  items: CartItem[];
  customizationGroups: CustomizationGroup[];
  unGroupedItems: CartItem[];
}

export function QuotePaymentStates({
  appState,
  total,
  items,
  customizationGroups,
  unGroupedItems,
}: QuotePaymentStatesProps) {
  if (appState === "awaitingConfirmation") {
    return (
      <div className="text-center py-10">
        <Clock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">
          Pago Pendiente de Confirmación
        </h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Hemos recibido tu comprobante. Validaremos el pago en las próximas
          24 horas hábiles.
        </p>
        <p className="text-lg font-semibold mt-4">
          Total a Pagar: ${total.toLocaleString("es-CL")}
        </p>
        <div className="mt-6">
          <QuoteDetails items={items} isEditing={true} />
        </div>
      </div>
    );
  }

  if (appState === "paid") {
    return (
      <div className="text-center py-10">
        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">
          ¡Pago Realizado con Éxito!
        </h2>
        <p className="text-muted-foreground">
          Tu cotización ha sido pagada. Gracias por tu compra.
        </p>
        <p className="text-lg font-semibold mt-2">
          Total Pagado: ${total.toLocaleString("es-CL")}
        </p>
        <div className="mt-6">
          <Button
            size="lg"
            onClick={() => alert("Iniciando descarga de PDF...")}
          >
            <Download className="mr-2 h-5 w-5" />
            Descargar Cotización en PDF
          </Button>
        </div>
        <FinalCustomizationDetails
          groups={customizationGroups}
          unGroupedItems={unGroupedItems}
          items={items}
        />
        <div className="mt-8 text-left">
          <h3 className="text-xl font-semibold text-center mb-4">
            Detalle de Productos y Precios
          </h3>
          <QuoteDetails items={items} isEditing={false} />
        </div>
        <SatisfactionSurvey />
      </div>
    );
  }

  return null;
}
