import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerTrigger,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { MessageSquare } from "lucide-react";
import { QuoteAssistant } from "@/components/quote/quote-assistant";
import { QuoteActionButtons } from "@/components/quote/quote-action-buttons";
import type { Quote } from "@/lib/types";
import type { AppState } from "@/lib/quote-types";

interface QuoteLayoutProps {
  appState: AppState;
  isEditing: boolean;
  total: number;
  quoteForAssistant: Quote | null;
  onSetAppState: (state: AppState) => void;
  onSetIsEditing: (editing: boolean) => void;
}

export function QuoteLayout({
  appState,
  isEditing,
  total,
  quoteForAssistant,
  onSetAppState,
  onSetIsEditing,
}: QuoteLayoutProps) {
  return (
    <>
      {/* Mobile Layout - Fixed bottom bar for viewing state */}
      {appState === "viewing" && (
        <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-3 flex justify-between items-center shadow-lg md:hidden">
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
                  {quoteForAssistant && (
                    <QuoteAssistant quote={quoteForAssistant} status={appState} />
                  )}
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
          <QuoteActionButtons 
            appState={appState} 
            isEditing={isEditing}
            onSetAppState={onSetAppState} 
            onSetIsEditing={onSetIsEditing}
          />
        </div>
      )}

      {/* Desktop Layout - Sidebar */}
      <aside className="hidden md:block p-4">
        {quoteForAssistant && (
          <QuoteAssistant quote={quoteForAssistant} status={appState} />
        )}
      </aside>
    </>
  );
}
