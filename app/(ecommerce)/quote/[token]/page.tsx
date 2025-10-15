"use client";

import { Suspense, useState } from "react";
import { SimpleNavigation } from "@/components/quote/simple-navigation";
// import { QuoteSimple } from "@/components/quote/quote-simple";
// import { QuotePaymentStates } from "@/components/quote/quote-payment-states";
import { AppState } from "@/lib/quote-types";
import QuoteDetails from "@/components/quote/quote-details";
import { useParams } from "next/navigation";
import { PaymentMethodSelection } from "@/components/payment-method-selection";

// Definir los steps de navegación
type Step = {
  id: AppState;
  name: string;
  description: string;
  component: React.ReactNode;
};

export default function QuotePage() {
  const params = useParams();
  const token = params.token as string;

  const navigationSteps = [
    {
      id: "viewing" as AppState,
      name: "Revisar",
      description: "Revisa los productos y precios",
      component: <QuoteDetails token={token} />,
    },
    {
      id: "payment" as AppState,
      name: "Pago",
      description: "Selecciona método de pago",
      component: <PaymentMethodSelection onSelectMethod={() => {}} />,
    },
  ];

  return (
    <Suspense fallback={<div>Cargando cotización...</div>}>
      <div className="p-4">
        <Navigation steps={navigationSteps} />
      </div>
    </Suspense>
  );
}

function Navigation({ steps }: { steps: Step[] }) {
  const [currentStep, setCurrentStep] = useState(0);
  return (
    <div className="space-y-4">
      <SimpleNavigation
        steps={steps}
        currentStepId={steps[currentStep].id}
        onNavigate={(step) =>
          setCurrentStep(steps.findIndex((s) => s.id === step))
        }
      />

      <div>{steps[currentStep].component}</div>

      <div className="flex justify-between border p-4 rounded-md">
        <button
          onClick={() => setCurrentStep(currentStep - 1)}
          className="border py-2 px-4 rounded-md bg-red-500 text-white"
        >
          Anterior
        </button>
        <button
          onClick={() => setCurrentStep(currentStep + 1)}
          className="border py-2 px-4 rounded-md bg-blue-500 text-white"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}
