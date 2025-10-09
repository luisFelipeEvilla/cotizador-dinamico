import { useCallback } from "react";
import { QuoteProgress, QuoteNavigation } from "@/components/quote/quote-progress";
import { QuoteWithWebSocket } from "@/components/quote/quote-with-websocket";
import { DynamicCustomizationForm } from "@/components/dynamic-customization-form";
import { CustomizationSummary } from "@/components/customization-summary";
import { PaymentMethodSelection } from "@/components/payment-method-selection";
import { ProductSelectionForGrouping } from "@/components/quote/product-selection-for-grouping";
import { QuotePaymentStates } from "@/components/quote/quote-payment-states";
import { QuoteActionButtons } from "@/components/quote/quote-action-buttons";
import type { Cart, CustomizationGroup, CartItem } from "@/lib/types";
import type { AppState } from "@/lib/quote-types";

interface QuoteMainContentProps {
  appState: AppState;
  isEditing: boolean;
  cart: Cart;
  total: number;
  customizationGroups: CustomizationGroup[];
  selectedProductIds: string[];
  groupedProductIds: string[];
  unGroupedItems: CartItem[];
  canGoBack: boolean;
  canGoForward: boolean;
  onNavigate: (state: AppState) => void;
  onProductSelection: (productId: string) => void;
  onStartConfiguration: () => void;
  onSetAppState: (state: AppState) => void;
  onSetIsEditing: (editing: boolean) => void;
  onSaveDynamicGroup: (dynamicFields: Record<string, any>) => void;
  onEditGroup: (groupId: string) => void;
  onSelectPaymentMethod: (methodType: string, proofFile?: File) => void;
  onGoToPayment: () => void;
  onTransferConfirmation: () => void;
  onCartUpdate: (updatedCart: Cart) => void;
  token: string;
  isMobile: boolean;
}

export function QuoteMainContent({
  appState,
  isEditing,
  cart,
  total,
  customizationGroups,
  selectedProductIds,
  groupedProductIds,
  unGroupedItems,
  canGoBack,
  canGoForward,
  onNavigate,
  onProductSelection,
  onStartConfiguration,
  onSetAppState,
  onSetIsEditing,
  onSaveDynamicGroup,
  onEditGroup,
  onSelectPaymentMethod,
  onGoToPayment,
  onTransferConfirmation,
  onCartUpdate,
  token,
  isMobile,
}: QuoteMainContentProps) {
  const renderProgressBar = () => {
    // Don't show progress bar in final states
    if (appState === "paid" || appState === "awaitingConfirmation") {
      return null;
    }

    return (
      <QuoteProgress
        currentState={appState}
        onNavigate={onNavigate}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
      />
    );
  };

  const renderNavigation = () => {
    // Don't show navigation in final states
    if (appState === "paid" || appState === "awaitingConfirmation") {
      return null;
    }

    return (
      <QuoteNavigation
        currentState={appState}
        onNavigate={onNavigate}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
      />
    );
  };

  const handlePaymentMethodSelection = (methodType: string, proofFile?: File) => {
    if (methodType === "webpay") {
      onGoToPayment();
    } else if (methodType === "transfer" || methodType === "check") {
      onTransferConfirmation();
    }
  };

  switch (appState) {
    case "grouping":
      return (
        <>
          {renderProgressBar()}
          <ProductSelectionForGrouping
            items={cart.items}
            selectedProductIds={selectedProductIds}
            groupedProductIds={groupedProductIds}
            onProductSelection={onProductSelection}
            onStartConfiguration={onStartConfiguration}
            onSetAppState={onSetAppState}
          />
          {renderNavigation()}
        </>
      );

    case "configuringGroup":
      return (
        <>
          {renderProgressBar()}
          <DynamicCustomizationForm
            productIds={selectedProductIds}
            onComplete={onSaveDynamicGroup}
            onCancel={() => onSetAppState("grouping")}
          />
          {renderNavigation()}
        </>
      );

    case "summary":
      return (
        <>
          {renderProgressBar()}
          <CustomizationSummary
            groups={customizationGroups}
            unGroupedItems={unGroupedItems}
            items={cart.items}
            onConfirm={() => onSetAppState("selectingPayment")}
            onEdit={onEditGroup}
          />
          {renderNavigation()}
        </>
      );

    case "selectingPayment":
      return (
        <>
          {renderProgressBar()}
          <PaymentMethodSelection
            onSelectMethod={handlePaymentMethodSelection}
          />
          {renderNavigation()}
        </>
      );

    case "awaitingConfirmation":
    case "paid":
      return (
        <QuotePaymentStates
          appState={appState}
          total={total}
          items={cart.items}
          customizationGroups={customizationGroups}
          unGroupedItems={unGroupedItems}
        />
      );

    default: // 'viewing' or 'editing'
      return (
        <>
          {renderProgressBar()}
          <QuoteWithWebSocket 
            cartId={token} 
            onCartUpdate={useCallback((updatedCart: Cart) => {
              onCartUpdate(updatedCart);
            }, [onCartUpdate])}
          />
          {!isMobile && (
            <div className="flex justify-between items-center p-4 bg-background rounded-lg shadow mt-6">
              <div className="text-xl font-bold">
                Total: ${total.toLocaleString("es-CL")}
              </div>
              <QuoteActionButtons 
                appState={appState} 
                isEditing={isEditing}
                onSetAppState={onSetAppState} 
                onSetIsEditing={onSetIsEditing}
              />
            </div>
          )}
          {renderNavigation()}
        </>
      );
  }
}
