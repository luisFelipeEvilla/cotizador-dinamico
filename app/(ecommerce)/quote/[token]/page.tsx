"use client";

import { Suspense } from "react";
import { useQuotePageState } from "@/hooks/use-quote-page-state";
import { QuoteLoadingState } from "@/components/quote/quote-loading-state";
import { QuoteMainContent } from "@/components/quote/quote-main-content";
import { QuoteLayout } from "@/components/quote/quote-layout";
import { useIsMobile } from "@/hooks/use-is-mobile";


function QuotePageContent() {
  const isMobile = useIsMobile();
  const {
    // State
    appState,
    setAppState,
    isEditing,
    setIsEditing,
    customizationGroups,
    selectedProductIds,
    token,
    cart,
    cartLoading,
    cartError,
    total,
    quoteForAssistant,
    groupedProductIds,
    unGroupedItems,
    
    // Actions
    setCart,
    goToPayment,
    handleTransferConfirmation,
    handleProductSelection,
    handleStartConfiguration,
    handleSaveDynamicGroup,
    handleEditGroup,
    handleNavigate,
    
    // Computed
    canGoBack,
    canGoForward,
  } = useQuotePageState();

  // Show loading or error states
  if (cartLoading || cartError || !cart) {
    return <QuoteLoadingState isLoading={cartLoading} error={cartError} />;
  }

  return (
    <div className="md:grid md:grid-cols-[1fr_400px] md:gap-8 min-h-screen bg-muted/40 md:p-4 md:sm:p-8">
      <main className="flex flex-col gap-2 pb-24 md:pb-0">
        <QuoteMainContent
          appState={appState}
          isEditing={isEditing}
          cart={cart}
          total={total}
          customizationGroups={customizationGroups}
          selectedProductIds={selectedProductIds}
          groupedProductIds={groupedProductIds}
          unGroupedItems={unGroupedItems}
          canGoBack={canGoBack}
          canGoForward={canGoForward}
          onNavigate={handleNavigate}
          onProductSelection={handleProductSelection}
          onStartConfiguration={handleStartConfiguration}
          onSetAppState={setAppState}
          onSetIsEditing={setIsEditing}
          onSaveDynamicGroup={handleSaveDynamicGroup}
          onEditGroup={handleEditGroup}
          onSelectPaymentMethod={(methodType, proofFile) => {
            if (methodType === "webpay") {
              goToPayment();
            } else if (methodType === "transfer" || methodType === "check") {
              handleTransferConfirmation();
            }
          }}
          onGoToPayment={goToPayment}
          onTransferConfirmation={handleTransferConfirmation}
          onCartUpdate={setCart}
          token={token}
          isMobile={isMobile}
        />
      </main>
      <QuoteLayout
        appState={appState}
        isEditing={isEditing}
        total={total}
        quoteForAssistant={quoteForAssistant}
        onSetAppState={setAppState}
        onSetIsEditing={setIsEditing}
      />
    </div>
  );
}

export default function QuotePage() {
  return (
    <Suspense fallback={<div>Cargando cotización...</div>}>
      <QuotePageContent />
    </Suspense>
  );
}
