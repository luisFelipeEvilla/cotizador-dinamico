import { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import type {
  CustomizationGroup,
  CustomizationSettings,
  Cart
} from "@/lib/types";
import { useCartById } from "@/hooks/use-cart-by-id";
import type { AppState } from "@/lib/quote-types";

export function useQuotePageState() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const token = params.token as string;

  const [appState, setAppState] = useState<AppState>("viewing");
  const [isEditing, setIsEditing] = useState(false);
  const [customizationGroups, setCustomizationGroups] = useState<CustomizationGroup[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);

  // Use the hook to get cart by ID
  const { cart, isLoading: cartLoading, error: cartError } = useCartById(token);

  const setCart = (updatedCart: Cart) => {
    // This could be implemented if needed for real-time updates
  };

  useEffect(() => {
    console.log("cart", cart);
    if (cart?.items) {
      console.log("cart items:", cart.items);
      console.log("cart items ids:", cart.items.map(item => item.id));
    }
  }, [cart]);

  const total = useMemo(() => {
    if (!cart) return 0;
    return cart.items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
  }, [cart]);

  // Convert cart to structure compatible with QuoteAssistant
  const quoteForAssistant = useMemo(() => {
    if (!cart) return null;
    return {
      id: cart.id || "unknown",
      customer: { name: cart.userId || "Cliente" },
      items: cart.items.map(item => ({
        id: item.id,
        sku: item.sku,
        name: item.name,
        price: item.price,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
        substitutedFrom: undefined
      })),
      status: "Pendiente" as const
    };
  }, [cart]);

  const groupedProductIds = useMemo(
    () => customizationGroups.flatMap((g) => g.productIds),
    [customizationGroups]
  );

  const unGroupedItems = useMemo(() => {
    if (!cart) return [];
    return cart.items.filter((item) => !groupedProductIds.includes(item.id));
  }, [cart, groupedProductIds]);

  const saveCustomizationToSession = useCallback(() => {
    const serializableGroups = customizationGroups.map((group) => ({
      ...group,
      settings: { ...group.settings, logoFile: null },
    }));
    sessionStorage.setItem(
      `customization_${token}`,
      JSON.stringify(serializableGroups)
    );
  }, [customizationGroups, token]);

  useEffect(() => {
    const savedCustomization = sessionStorage.getItem(`customization_${token}`);
    if (savedCustomization) {
      try {
        const parsedGroups = JSON.parse(savedCustomization);
        if (Array.isArray(parsedGroups)) setCustomizationGroups(parsedGroups);
      } catch (e) {
        console.error("Error al recuperar la personalización", e);
      }
    }
  }, [token]);

  const handlePaymentSuccess = useCallback(() => {
    if (cart) {
      setAppState("paid");
    }
  }, [cart]);

  useEffect(() => {
    if (searchParams.get("payment") === "success" && appState !== "paid") {
      handlePaymentSuccess();
    }
  }, [searchParams, appState, handlePaymentSuccess]);

  const goToPayment = () => {
    saveCustomizationToSession();
    const returnUrl = `/quote/${token}`;
    router.push(
      `/payment-simulation?total=${total}&returnUrl=${encodeURIComponent(
        returnUrl
      )}`
    );
  };

  const handleTransferConfirmation = () => {
    saveCustomizationToSession();
    setAppState("awaitingConfirmation");
  };

  const handleProductSelection = (productId: string) => {
    console.log("handleProductSelection called with productId:", productId);
    setSelectedProductIds((prev) => {
      const newSelection = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      console.log("new selectedProductIds:", newSelection);
      return newSelection;
    });
  };

  const handleStartConfiguration = () => setAppState("configuringGroup");

  const handleSaveGroup = (settings: CustomizationSettings) => {
    const newGroup: CustomizationGroup = {
      id: `group-${Date.now()}`,
      productIds: selectedProductIds,
      settings,
    };
    setCustomizationGroups((prev) => [...prev, newGroup]);
    setSelectedProductIds([]);
    setAppState("grouping");
  };

  const handleSaveDynamicGroup = (dynamicFields: Record<string, any>) => {
    const newGroup: CustomizationGroup = {
      id: `group-${Date.now()}`,
      productIds: selectedProductIds,
      settings: {
        logoFile: null,
        logoPreview: null,
        type: "print",
        dynamicFields,
      },
    };
    setCustomizationGroups((prev) => [...prev, newGroup]);
    setSelectedProductIds([]);
    setAppState("grouping");
  };

  const handleEditGroup = (groupId: string) =>
    alert("La edición no está implementada en esta demo.");

  const handleNavigate = (newState: AppState) => {
    // Validations for navigation
    if (newState === "grouping" && appState === "viewing") {
      setAppState(newState);
      return;
    }

    if (
      newState === "summary" &&
      (appState === "grouping" || appState === "configuringGroup")
    ) {
      setAppState(newState);
      return;
    }

    if (newState === "selectingPayment" && appState === "summary") {
      setAppState(newState);
      return;
    }

    // For other cases, allow backward navigation
    if (getStepIndex(newState) < getStepIndex(appState)) {
      setAppState(newState);
    }
  };

  const getStepIndex = (state: AppState): number => {
    const steps = [
      "viewing",
      "grouping",
      "configuringGroup",
      "summary",
      "selectingPayment",
      "awaitingConfirmation",
      "paid",
    ];
    return steps.indexOf(state);
  };

  const canGoBack = getStepIndex(appState) > 0;
  const canGoForward =
    getStepIndex(appState) < 6 &&
    appState !== "paid" &&
    appState !== "awaitingConfirmation";

  return {
    // State
    appState,
    setAppState,
    isEditing,
    setIsEditing,
    customizationGroups,
    selectedProductIds,
    editingGroupId,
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
    handleSaveGroup,
    handleSaveDynamicGroup,
    handleEditGroup,
    handleNavigate,
    
    // Computed
    canGoBack,
    canGoForward,
  };
}
