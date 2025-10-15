import { QuoteActionButtons } from "./quote-action-buttons";
import { QuoteTable } from "./quote-table";
import { QuoteItem } from "@/lib/types";
import { useQuote } from "@/hooks/use-quote";

interface QuoteDetailsProps {
  token: string;
}

export default function QuoteDetails({ token }: QuoteDetailsProps) {
  const { quote, isLoading, error } = useQuote(token);

  if (isLoading) {
    return <div>Cargando cotización...</div>;
  }

  if (error || !quote) {
    return <div>Error: {error || "No se pudo cargar la cotización"}</div>;
  }

  const total = quote?.items.reduce(
    (acc: number, item: QuoteItem) => acc + item.price * item.quantity,
    0
  );

  return (
    <>
      <QuoteTable items={quote.items} isEditing={false} onUpdate={() => {}} />
      <p className="flex justify-between items-center p-4 bg-background rounded-lg shadow mt-6 text-xl font-bold">
        Total: ${total?.toLocaleString("es-CL") || 0}
      </p>
    </>
  );
}
