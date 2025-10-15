import { useState, useEffect } from "react";
import { cotizadorClient } from "@/services/api.service";

interface PaymentMethod {
  _id: string;
  name: string;
  type: "webpay" | "transfer" | "check";
  displayName: string;
  icon: string;
  isActive: boolean;
  requiresProof: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export function usePaymentMethods() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await cotizadorClient.get("/payment-methods");
      const data = await response.data;
      setPaymentMethods(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
      console.error("Error fetching payment methods:", err);
    } finally {
      setLoading(false);
    }
  };

  return {
    paymentMethods,
    loading,
    error,
    refetch: fetchPaymentMethods,
  };
}
