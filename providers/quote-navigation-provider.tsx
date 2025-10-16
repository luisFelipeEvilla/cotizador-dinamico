"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { AppState } from "@/lib/quote-types";

interface QuoteNavigationContextType {
  currentStep: number;
  totalSteps: number;
  stepName: string;
  stepId: AppState;
  setCurrentStep: (step: number) => void;
  setStepInfo: (info: {
    currentStep: number;
    totalSteps: number;
    stepName: string;
    stepId: AppState;
  }) => void;
}

const QuoteNavigationContext = createContext<
  QuoteNavigationContextType | undefined
>(undefined);

export function QuoteNavigationProvider({ children }: { children: ReactNode }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(2);
  const [stepName, setStepName] = useState("Revisión");
  const [stepId, setStepId] = useState<AppState>("viewing");

  const setStepInfo = (info: {
    currentStep: number;
    totalSteps: number;
    stepName: string;
    stepId: AppState;
  }) => {
    setCurrentStep(info.currentStep);
    setTotalSteps(info.totalSteps);
    setStepName(info.stepName);
    setStepId(info.stepId);
  };

  return (
    <QuoteNavigationContext.Provider
      value={{
        currentStep,
        totalSteps,
        stepName,
        stepId,
        setCurrentStep,
        setStepInfo,
      }}
    >
      {children}
    </QuoteNavigationContext.Provider>
  );
}

export function useQuoteNavigation() {
  const context = useContext(QuoteNavigationContext);
  if (context === undefined) {
    // Return default values if not in quote navigation context
    return {
      currentStep: 0,
      totalSteps: 2,
      stepName: "Revisión",
      stepId: "viewing" as AppState,
      setCurrentStep: () => {},
      setStepInfo: () => {},
    };
  }
  return context;
}

