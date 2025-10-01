"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

type AppState = 
  | "viewing"
  | "editing"
  | "grouping"
  | "configuringGroup"
  | "summary"
  | "selectingPayment"
  | "awaitingConfirmation"
  | "paid";

interface QuoteProgressProps {
  currentState: AppState;
  onNavigate: (state: AppState) => void;
  canGoBack: boolean;
  canGoForward: boolean;
}

const steps = [
  { id: "viewing", name: "Revisar Cotización", description: "Revisa los productos y precios" },
  { id: "editing", name: "Modificar", description: "Edita productos si es necesario" },
  { id: "grouping", name: "Agrupar", description: "Agrupa productos para personalizar" },
  { id: "configuringGroup", name: "Configurar", description: "Personaliza los productos" },
  { id: "summary", name: "Resumen", description: "Revisa la personalización" },
  { id: "selectingPayment", name: "Pago", description: "Selecciona método de pago" },
  { id: "awaitingConfirmation", name: "Confirmación", description: "Esperando confirmación" },
  { id: "paid", name: "Completado", description: "Pago realizado" },
] as const;

const getStepIndex = (state: AppState): number => {
  return steps.findIndex(step => step.id === state);
};

const getPreviousStep = (currentState: AppState): AppState | null => {
  const currentIndex = getStepIndex(currentState);
  if (currentIndex <= 0) return null;
  return steps[currentIndex - 1].id as AppState;
};

const getNextStep = (currentState: AppState): AppState | null => {
  const currentIndex = getStepIndex(currentState);
  if (currentIndex >= steps.length - 1) return null;
  return steps[currentIndex + 1].id as AppState;
};

export function QuoteProgress({ currentState, onNavigate, canGoBack, canGoForward }: QuoteProgressProps) {
  const currentIndex = getStepIndex(currentState);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      {/* Barra de progreso */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700">Progreso de la Cotización</h3>
          <span className="text-sm text-gray-500">
            Paso {currentIndex + 1} de {steps.length}
          </span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Información del paso actual */}
      <div>
        <h4 className="font-semibold text-gray-900">{steps[currentIndex]?.name}</h4>
        <p className="text-sm text-gray-600">{steps[currentIndex]?.description}</p>
      </div>
    </div>
  );
}

// Componente separado para los botones de navegación
export function QuoteNavigation({ currentState, onNavigate, canGoBack, canGoForward }: QuoteProgressProps) {
  const currentIndex = getStepIndex(currentState);
  const previousStep = getPreviousStep(currentState);
  const nextStep = getNextStep(currentState);

  const handlePrevious = () => {
    if (previousStep) {
      onNavigate(previousStep);
    }
  };

  const handleNext = () => {
    if (nextStep) {
      onNavigate(nextStep);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevious}
          disabled={!canGoBack || !previousStep}
          className="flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Anterior
        </Button>

        <div className="flex items-center gap-2">
          {steps.map((step, index) => (
            <button
              key={step.id}
              onClick={() => onNavigate(step.id as AppState)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                index === currentIndex
                  ? "bg-blue-600 scale-125"
                  : index < currentIndex
                  ? "bg-blue-400 hover:bg-blue-500"
                  : "bg-gray-300 hover:bg-gray-400"
              }`}
              title={step.name}
            />
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          disabled={!canGoForward || !nextStep}
          className="flex items-center gap-2"
        >
          Siguiente
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
