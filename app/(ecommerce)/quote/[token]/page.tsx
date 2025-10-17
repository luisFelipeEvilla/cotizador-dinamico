"use client";

import { Suspense, useState, useEffect } from "react";
import { AppState } from "@/lib/quote-types";
import { useParams } from "next/navigation";
import { PaymentMethodSelection } from "@/components/payment-method-selection";
import { QuoteSummaryCard } from "@/components/quote/quote-summary-card";
import { CompactChat } from "@/components/quote/compact-chat";
import { useQuote } from "@/hooks/use-quote";
import { Button } from "@/components/ui/button";
import {
  QuoteNavigationProvider,
  useQuoteNavigation,
} from "@/providers/quote-navigation-provider";

// Definir los steps de navegación
type Step = {
  id: AppState;
  name: string;
  description: string;
};

export default function QuotePage() {
  const params = useParams();
  const token = params.token as string;

  const [currentStep, setCurrentStep] = useState(0);
  const { quote, isLoading, error, updateQuoteItem } = useQuote(token);
  const { setStepInfo } = useQuoteNavigation();

  const navigationSteps: Step[] = [
    {
      id: "viewing" as AppState,
      name: "Revisar",
      description: "Revisa los productos y precios",
    },
    // {
    //   id: "selecting" as AppState,
    //   name: "Seleccionar Productos",
    //   description: "Selecciona productos para personalizar",
    // },
    // {
    //   id: "configuringGroup" as AppState,
    //   name: "Personalización",
    //   description: "Elige opciones de personalización",
    // },
    {
      id: "payment" as AppState,
      name: "Pago",
      description: "Selecciona método de pago",
    },
  ];

  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === navigationSteps.length - 1;

  // Update navigation context whenever step changes
  useEffect(() => {
    const currentStepData = navigationSteps[currentStep];
    if (currentStepData) {
      setStepInfo({
        currentStep,
        totalSteps: navigationSteps.length,
        stepName: currentStepData.name,
        stepId: currentStepData.id,
      });
    }
  }, [currentStep, navigationSteps, setStepInfo]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Cargando cotización...
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Error: {error || "No se pudo cargar la cotización"}
      </div>
    );
  }

  const total = quote.items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  return (
    <Suspense fallback={<div>Cargando cotización...</div>}>
      <QuoteNavigationProvider>
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-md mx-auto bg-white min-h-screen shadow-xl flex flex-col">
            {/* Content */}
            <div className="flex-1 overflow-auto p-4 space-y-4">
              {/* Quote Summary */}
              {currentStep === 0 && (
                <QuoteSummaryCard
                  quoteNumber={quote.id}
                  items={quote.items}
                  total={total}
                  isEditing={true}
                  onQuantityChange={(id, quantity) => {
                    updateQuoteItem({ itemId: id, quantity });
                  }}
                />
              )}

              {/* Payment Method Selection */}
              {currentStep === 1 && <PaymentMethodSelection />}

              {/* Compact Chat */}
              <CompactChat conversationId={token} />
            </div>

            {/* Navigation Buttons */}
            <div className="p-4 border-t bg-white sticky bottom-0">
              <div className="flex gap-3">
                <Button
                  onClick={() => setCurrentStep(currentStep - 1)}
                  disabled={isFirstStep}
                  variant="outline"
                  className="flex-1 h-12"
                >
                  Anterior
                </Button>
                <Button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  disabled={isLastStep}
                  className="flex-1 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          </div>
        </div>
      </QuoteNavigationProvider>
    </Suspense>
  );
}
