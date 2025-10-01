"use client";

import { useState, useMemo, useEffect, Suspense, useCallback } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import type {
  Quote,
  CustomizationGroup,
  CustomizationSettings,
} from "@/lib/types";
import { QuoteDetails } from "@/components/quote-details";
import { QuoteAssistant } from "@/components/quote-assistant";
import { SatisfactionSurvey } from "@/components/satisfaction-survey";
import { PaymentMethodSelection } from "@/components/payment-method-selection";
import { GroupCustomizationForm } from "@/components/group-customization-form";
import { CustomizationSummary } from "@/components/customization-summary";
import { FinalCustomizationDetails } from "@/components/final-customization-details";
import { QuoteProgress, QuoteNavigation } from "@/components/quote-progress";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  CheckCircle2,
  Package,
  Download,
  MessageSquare,
  Clock,
  ShieldX,
} from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerTrigger,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-is-mobile";
import Image from "next/image";
import Link from "next/link";

const STATIC_QUOTE_TOKEN = "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8";

const exampleQuote: Quote = {
  id: "QT-2024-001",
  customer: { name: "Juan Pérez" },
  items: [
    {
      id: "prod-01",
      sku: "TS-COT-BLU-M",
      name: "Camiseta de Algodón Premium",
      price: 25.0,
      size: "M",
      color: "Azul",
      quantity: 2,
      imageUrl: "/placeholder.svg?width=64&height=64",
    },
    {
      id: "prod-02-sub",
      sku: "JN-MDN-BLK-32",
      name: "Jeans Modernos Slim Fit",
      price: 55.0,
      size: "32",
      color: "Negro",
      quantity: 1,
      imageUrl: "/placeholder.svg?width=64&height=64",
      substitutedFrom: { sku: "JN-CLS-BLK-32", name: "Jeans Clásicos" },
    },
    {
      id: "prod-03",
      sku: "SNK-SPT-WHT-42",
      name: "Zapatillas Deportivas",
      price: 89.99,
      size: "42",
      color: "Blanco",
      quantity: 1,
      imageUrl: "/placeholder.svg?width=64&height=64",
    },
    {
      id: "prod-04-new",
      sku: "HD-GRY-L",
      name: "Sudadera con Capucha",
      price: 45.5,
      size: "L",
      color: "Gris",
      quantity: 1,
      imageUrl: "/placeholder.svg?width=64&height=64",
    },
  ],
  unavailableItems: [
    {
      id: "prod-04",
      sku: "JKT-LTH-BLK-L",
      name: "Chaqueta de Cuero",
      size: "L",
      color: "Negro",
      imageUrl: "/placeholder.svg?width=64&height=64",
    },
  ],
  status: "Pendiente",
};

type AppState =
  | "viewing"
  | "editing"
  | "grouping"
  | "configuringGroup"
  | "summary"
  | "selectingPayment"
  | "awaitingConfirmation"
  | "paid";

function QuotePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useIsMobile();

  const [quote, setQuote] = useState<Quote | null>(null);
  const [appState, setAppState] = useState<AppState>("viewing");
  const [customizationGroups, setCustomizationGroups] = useState<
    CustomizationGroup[]
  >([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);

  const params = useParams();
  const token = params.token as string;

  // --- INICIO: Lógica para decodificar el payload de la URL ---
  useEffect(() => {
    if (token === STATIC_QUOTE_TOKEN) {
      setQuote(exampleQuote);
      return;
    }

    try {
      const decodedJson = Buffer.from(token, "base64").toString("utf8");
      const parsedQuote = JSON.parse(decodedJson) as Quote;
      setQuote(parsedQuote);
    } catch (error) {
      console.error("Error al decodificar la cotización desde la URL:", error);
      setQuote(null); // Marcar como inválido si hay un error
    }
  }, [token]);
  // --- FIN: Lógica para decodificar el payload de la URL ---

  const total = useMemo(() => {
    if (!quote) return 0;
    return quote.items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
  }, [quote]);

  const groupedProductIds = useMemo(
    () => customizationGroups.flatMap((g) => g.productIds),
    [customizationGroups]
  );
  const unGroupedItems = useMemo(() => {
    if (!quote) return [];
    return quote.items.filter((item) => !groupedProductIds.includes(item.id));
  }, [quote, groupedProductIds]);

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
    if (quote) {
      setQuote((prevQuote) => ({ ...prevQuote!, status: "Pagado" }));
      setAppState("paid");
    }
  }, [quote]);

  useEffect(() => {
    if (searchParams.get("payment") === "success" && appState !== "paid") {
      handlePaymentSuccess();
    }
  }, [searchParams, appState, handlePaymentSuccess]);

  if (!quote) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-muted/40">
        <Card className="w-full max-w-md text-center p-8">
          <ShieldX className="mx-auto h-16 w-16 text-red-500 mb-4" />
          <CardHeader>
            <CardTitle className="text-2xl text-red-600">
              Cotización no válida
            </CardTitle>
            <CardDescription>
              El enlace a la cotización no es válido o está corrupto. Por favor,
              genera uno nuevo desde la página de inicio.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/">Volver al Inicio</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleUpdateQuote = (updatedItems: Quote["items"]) =>
    setQuote((prevQuote) => ({ ...prevQuote!, items: updatedItems }));
  const handleDeleteItem = (itemId: string) =>
    setQuote((prevQuote) => ({
      ...prevQuote!,
      items: prevQuote!.items.filter((item) => item.id !== itemId),
    }));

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
    setQuote((prev) => ({ ...prev!, status: "Pendiente de Confirmación" }));
    setAppState("awaitingConfirmation");
  };

  const handleProductSelection = (productId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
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

  const handleEditGroup = (groupId: string) =>
    alert("La edición no está implementada en esta demo.");

  const handleNavigate = (newState: AppState) => {
    // Validaciones para navegación
    if (newState === "grouping" && appState === "viewing") {
      setAppState(newState);
      return;
    }
    
    if (newState === "editing" && (appState === "viewing" || appState === "grouping")) {
      setAppState(newState);
      return;
    }
    
    if (newState === "summary" && (appState === "grouping" || appState === "configuringGroup")) {
      setAppState(newState);
      return;
    }
    
    if (newState === "selectingPayment" && appState === "summary") {
      setAppState(newState);
      return;
    }
    
    // Para otros casos, permitir navegación hacia atrás
    if (getStepIndex(newState) < getStepIndex(appState)) {
      setAppState(newState);
    }
  };

  const getStepIndex = (state: AppState): number => {
    const steps = ["viewing", "editing", "grouping", "configuringGroup", "summary", "selectingPayment", "awaitingConfirmation", "paid"];
    return steps.indexOf(state);
  };

  const canGoBack = getStepIndex(appState) > 0;
  const canGoForward = getStepIndex(appState) < 7 && appState !== "paid" && appState !== "awaitingConfirmation";

  const ActionButtons = () => (
    <div className="flex gap-2">
      {appState === "viewing" && (
        <>
          <Button variant="outline" onClick={() => setAppState("editing")}>
            Modificar
          </Button>
          <Button onClick={() => setAppState("grouping")}>
            Confirmar y Pagar
          </Button>
        </>
      )}
      {appState === "editing" && (
        <>
          <Button variant="outline" onClick={() => setAppState("viewing")}>
            Cancelar
          </Button>
          <Button onClick={() => setAppState("grouping")}>
            Confirmar y Pagar
          </Button>
        </>
      )}
    </div>
  );

  const ProductSelectionForGrouping = () => (
    <Card>
      <CardHeader>
        <CardTitle>Paso 1: Agrupar Productos para Personalizar</CardTitle>
        <CardDescription>
          Selecciona los productos que compartirán la misma configuración.
          Puedes dejar productos sin seleccionar.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {quote.items.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-4 p-2 rounded-md transition-colors ${
                groupedProductIds.includes(item.id)
                  ? "bg-gray-100 opacity-60"
                  : "hover:bg-gray-50"
              }`}
            >
              <Checkbox
                id={`product-${item.id}`}
                checked={selectedProductIds.includes(item.id)}
                disabled={groupedProductIds.includes(item.id)}
                onCheckedChange={() => handleProductSelection(item.id)}
              />
              <Label
                htmlFor={`product-${item.id}`}
                className={`flex-grow flex items-center gap-4 ${
                  groupedProductIds.includes(item.id)
                    ? "cursor-not-allowed"
                    : "cursor-pointer"
                }`}
              >
                <Image
                  src={item.imageUrl || "/placeholder.svg"}
                  alt={item.name}
                  width={40}
                  height={40}
                  className="rounded-md"
                />
                <span>{item.name}</span>
              </Label>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <Button onClick={() => setAppState("summary")}>
          Finalizar y Ver Resumen
        </Button>
        <Button
          onClick={handleStartConfiguration}
          disabled={selectedProductIds.length === 0}
        >
          Configurar Selección ({selectedProductIds.length})
        </Button>
      </CardFooter>
    </Card>
  );

  const MainContent = () => {
    const renderProgressBar = () => {
      // No mostrar barra de progreso en estados finales
      if (appState === "paid" || appState === "awaitingConfirmation") {
        return null;
      }
      
      return (
        <QuoteProgress
          currentState={appState}
          onNavigate={handleNavigate}
          canGoBack={canGoBack}
          canGoForward={canGoForward}
        />
      );
    };

    const renderNavigation = () => {
      // No mostrar navegación en estados finales
      if (appState === "paid" || appState === "awaitingConfirmation") {
        return null;
      }
      
      return (
        <QuoteNavigation
          currentState={appState}
          onNavigate={handleNavigate}
          canGoBack={canGoBack}
          canGoForward={canGoForward}
        />
      );
    };

    switch (appState) {
      case "grouping":
        return (
          <>
            {renderProgressBar()}
            <ProductSelectionForGrouping />
            {renderNavigation()}
          </>
        );
      case "configuringGroup":
        return (
          <>
            {renderProgressBar()}
            <GroupCustomizationForm
              onComplete={handleSaveGroup}
              onCancel={() => setAppState("grouping")}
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
              items={quote.items}
              onConfirm={() => setAppState("selectingPayment")}
              onEdit={handleEditGroup}
            />
            {renderNavigation()}
          </>
        );
      case "selectingPayment":
        return (
          <>
            {renderProgressBar()}
            <PaymentMethodSelection
              onSelectMethod={(methodType, proofFile) => {
                if (methodType === 'webpay') {
                  goToPayment();
                } else if (methodType === 'transfer' || methodType === 'check') {
                  handleTransferConfirmation();
                }
              }}
            />
            {renderNavigation()}
          </>
        );
      case "awaitingConfirmation":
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
              <QuoteDetails items={quote.items} isEditing={false} />
            </div>
          </div>
        );
      case "paid":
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
              items={quote.items}
            />
            <div className="mt-8 text-left">
              <h3 className="text-xl font-semibold text-center mb-4">
                Detalle de Productos y Precios
              </h3>
              <QuoteDetails items={quote.items} isEditing={false} />
            </div>
            <SatisfactionSurvey />
          </div>
        );
      default: // 'viewing' or 'editing'
        return (
          <>
            {renderProgressBar()}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl">
                      Cotización #{quote.id}
                    </CardTitle>
                    <CardDescription>
                      Cliente: {quote.customer.name}
                    </CardDescription>
                  </div>
                  <Badge>{quote.status}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <QuoteDetails
                  items={quote.items}
                  isEditing={appState === "editing"}
                  onUpdate={handleUpdateQuote}
                  onDeleteItem={handleDeleteItem}
                />
              </CardContent>
            </Card>
            {!isMobile && (
              <div className="flex justify-between items-center p-4 bg-background rounded-lg shadow mt-6">
                <div className="text-xl font-bold">
                  Total: ${total.toLocaleString("es-CL")}
                </div>
                <ActionButtons />
              </div>
            )}
            {renderNavigation()}
          </>
        );
    }
  };

  return (
    <div className="md:grid md:grid-cols-[1fr_400px] md:gap-8 min-h-screen bg-muted/40 md:p-4 md:sm:p-8">
      <main className="flex flex-col gap-2 pb-24 md:pb-0">
        <MainContent />
      </main>
      {isMobile ? (
        <>
          {(appState === "viewing" || appState === "editing") && (
            <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-3 flex justify-between items-center shadow-lg">
              <div className="flex items-center gap-4">
                <Drawer>
                  <DrawerTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MessageSquare className="h-6 w-6" />
                    </Button>
                  </DrawerTrigger>
                  <DrawerContent className="h-[80vh]">
                    <DrawerHeader>
                      <DrawerTitle>Asistente de Cotización</DrawerTitle>
                    </DrawerHeader>
                    <div className="overflow-auto flex-grow">
                      <QuoteAssistant quote={quote} status={appState} />
                    </div>
                  </DrawerContent>
                </Drawer>
                <div>
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-lg font-bold">
                    ${total.toLocaleString("es-CL")}
                  </p>
                </div>
              </div>
              <ActionButtons />
            </div>
          )}
        </>
      ) : (
        <aside className="p-4 hidden md:block">
          <QuoteAssistant quote={quote} status={appState} />
        </aside>
      )}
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
