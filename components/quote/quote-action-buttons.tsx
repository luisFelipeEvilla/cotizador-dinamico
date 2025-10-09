import { Button } from "@/components/ui/button";
import type { AppState } from "@/lib/quote-types";

interface QuoteActionButtonsProps {
  appState: AppState;
  isEditing: boolean;
  onSetAppState: (state: AppState) => void;
  onSetIsEditing: (editing: boolean) => void;
}

export function QuoteActionButtons({ 
  appState, 
  isEditing, 
  onSetAppState, 
  onSetIsEditing 
}: QuoteActionButtonsProps) {
  if (appState === "viewing") {
    if (isEditing) {
      return (
        <>
          <Button variant="outline" onClick={() => onSetIsEditing(false)}>
            Cancelar
          </Button>
          <Button onClick={() => onSetAppState("grouping")}>
            Confirmar y Pagar
          </Button>
        </>
      );
    }

    return (
      <>
        <Button variant="outline" onClick={() => onSetIsEditing(true)}>
          Modificar
        </Button>
        <Button onClick={() => onSetAppState("grouping")}>
          Confirmar y Pagar
        </Button>
      </>
    );
  }

  return null;
}
