"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AppState } from "@/lib/quote-types";

interface Step {
  id: AppState;
  name: string;
  description: string;
}

interface SimpleNavigationProps {
  steps: Step[];
  currentStep: AppState;
  onNavigate: (step: AppState) => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
  className?: string;
}

export function SimpleNavigation({
  steps,
  currentStep,
  className = "",
}: SimpleNavigationProps) {
  const currentIndex = steps.findIndex(step => step.id === currentStep);
  const currentStepData = steps[currentIndex];
  
  const previousStep = currentIndex > 0 ? steps[currentIndex - 1] : null;
  const nextStep = currentIndex < steps.length - 1 ? steps[currentIndex + 1] : null;

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700">
            {currentStepData?.name || "Cotización"}
          </h3>
          <span className="text-sm text-gray-500">
            Paso {currentIndex + 1} de {steps.length}
          </span>
        </div>
        
        {/* Progress line */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }}
          />
        </div>
        
        {currentStepData?.description && (
          <p className="text-sm text-gray-600 mt-2">
            {currentStepData.description}
          </p>
        )}
      </div>

      {/* Step indicators */}
      <div className="flex justify-between mb-4">
        {steps.map((step, index) => (
          <button
            key={step.id}
            // onClick={() => onNavigate(step.id)}
            disabled={index > currentIndex}
            className={`
              flex flex-col items-center p-2 rounded-lg transition-all duration-200
              ${index <= currentIndex 
                ? 'text-blue-600 hover:bg-blue-50 cursor-pointer' 
                : 'text-gray-400 cursor-not-allowed'
              }
              ${index === currentIndex ? 'bg-blue-50' : ''}
            `}
          >
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
              ${index <= currentIndex 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-400'
              }
            `}>
              {index + 1}
            </div>
            <span className="text-xs mt-1 text-center max-w-16">
              {step.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
