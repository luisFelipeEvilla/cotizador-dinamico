"use client";

import type React from "react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadCloud, CreditCard, Banknote, Receipt } from "lucide-react";
import Image from "next/image";
import { usePaymentMethods } from "@/hooks/use-payment-methods";
export function PaymentMethodSelection() {
  const { paymentMethods, loading, error } = usePaymentMethods();
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  const iconMap = {
    webpay: CreditCard,
    transfer: Banknote,
    check: Receipt,
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setProofFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMethodClick = (
    methodId: string,
    methodType: "webpay" | "transfer" | "check"
  ) => {
    setSelectedMethod(methodId);
    setProofFile(null);
    setProofPreview(null);
  };

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Elige tu Método de Pago</h1>
          <p className="text-muted-foreground">
            Cargando métodos de pago disponibles...
          </p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Elige tu Método de Pago</h1>
          <p className="text-muted-foreground">
            Error al cargar los métodos de pago
          </p>
        </div>
        <div className="text-center text-red-600">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (paymentMethods.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Elige tu Método de Pago</h1>
          <p className="text-muted-foreground">
            No hay métodos de pago disponibles
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-xl font-semibold text-gray-900">
            Elige tu Método de Pago
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Método preferido con transacciones seguras
          </p>
        </div>

        <div className="p-4">
          <div className="space-y-2">
            {paymentMethods.map((method) => {
              const IconComponent = iconMap[method.type];
              const requiresProof = method.requiresProof;
              const isSelected = selectedMethod === method.id;

              if (!method.isActive) {
                return null;
              }

              return (
                <div key={method.id}>
                  <button
                    onClick={() =>
                      method.isActive &&
                      handleMethodClick(method.id, method.type)
                    }
                    disabled={!method.isActive}
                    className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all duration-200 ${
                      !method.isActive
                        ? "border-gray-200 bg-gray-50 cursor-not-allowed opacity-60"
                        : isSelected
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/30"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          method.type === "webpay"
                            ? "bg-blue-100"
                            : method.type === "transfer"
                            ? "bg-emerald-100"
                            : "bg-purple-100"
                        }`}
                      >
                        <IconComponent
                          className={`w-5 h-5 ${
                            method.type === "webpay"
                              ? "text-blue-600"
                              : method.type === "transfer"
                              ? "text-emerald-600"
                              : "text-purple-600"
                          }`}
                        />
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <p
                            className={`font-medium ${
                              !method.isActive
                                ? "text-gray-500"
                                : "text-gray-900"
                            }`}
                          >
                            {method.displayName}
                          </p>
                          {!method.isActive && (
                            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                              No disponible
                            </span>
                          )}
                        </div>
                        {requiresProof && method.isActive && (
                          <p className="text-xs text-amber-600">
                            Requiere comprobante
                          </p>
                        )}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 transition-all duration-200 ${
                        !method.isActive
                          ? "border-gray-300 bg-gray-200"
                          : isSelected
                          ? "border-blue-500 bg-blue-500"
                          : "border-gray-300"
                      }`}
                    >
                      {isSelected && method.isActive && (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {selectedMethod &&
            (() => {
              const method = paymentMethods.find(
                (m) => m.id === selectedMethod
              );
              return method?.requiresProof ? (
                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="space-y-3">
                    <Label
                      htmlFor={`proof-upload-${selectedMethod}`}
                      className="text-sm font-medium text-gray-700"
                    >
                      Sube tu Comprobante
                    </Label>
                    <div className="flex items-center justify-center w-full">
                      <label
                        htmlFor={`proof-upload-${selectedMethod}`}
                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-amber-300 rounded-lg cursor-pointer bg-white hover:bg-amber-50 transition-colors"
                      >
                        {proofPreview ? (
                          <Image
                            src={proofPreview || "/placeholder.svg"}
                            alt="Vista previa del comprobante"
                            width={120}
                            height={120}
                            className="object-contain h-full p-2 rounded"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center">
                            <UploadCloud className="w-6 h-6 text-amber-500 mb-2" />
                            <p className="text-sm font-medium text-gray-600">
                              Haz clic para subir
                            </p>
                            <p className="text-xs text-gray-500">
                              PNG, JPG, PDF
                            </p>
                          </div>
                        )}
                        <Input
                          id={`proof-upload-${selectedMethod}`}
                          type="file"
                          className="hidden"
                          onChange={handleFileChange}
                          accept="image/*,application/pdf"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ) : null;
            })()}
        </div>
      </div>
    </div>
  );
}
