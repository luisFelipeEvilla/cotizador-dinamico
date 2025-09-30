"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { UploadCloud, CreditCard, Banknote } from "lucide-react"
import Image from "next/image"

interface PaymentMethodSelectionProps {
  onSelectWebpay: () => void
  onSelectTransfer: () => void
}

export function PaymentMethodSelection({ onSelectWebpay, onSelectTransfer }: PaymentMethodSelectionProps) {
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [proofPreview, setProofPreview] = useState<string | null>(null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setProofFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setProofPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold">Elige tu Método de Pago</h1>
        <p className="text-muted-foreground">Selecciona cómo te gustaría pagar tu pedido.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-8">
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-4">
              <CreditCard className="w-8 h-8 text-primary" />
              <div>
                <CardTitle>Pago con Tarjeta (Webpay)</CardTitle>
                <CardDescription>Seguro, rápido e instantáneo.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <p>
              Paga de forma segura con tus tarjetas de crédito, débito o prepago a través de nuestra pasarela de pago
              Webpay.
            </p>
          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" onClick={onSelectWebpay}>
              Continuar a Webpay
            </Button>
          </CardFooter>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-4">
              <Banknote className="w-8 h-8 text-primary" />
              <div>
                <CardTitle>Transferencia o Cheque</CardTitle>
                <CardDescription>Requiere confirmación manual.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-grow space-y-4">
            <p>
              Realiza una transferencia bancaria o deposita un cheque. Luego, sube el comprobante para que podamos
              validar tu pago.
            </p>
            <div className="space-y-2">
              <Label htmlFor="proof-upload">Sube tu Comprobante</Label>
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="proof-upload"
                  className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                >
                  {proofPreview ? (
                    <Image
                      src={proofPreview || "/placeholder.svg"}
                      alt="Vista previa del comprobante"
                      width={150}
                      height={150}
                      className="object-contain h-full p-2"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <UploadCloud className="w-8 h-8 mb-2 text-gray-400" />
                      <p className="text-sm text-center text-gray-500">
                        <span className="font-semibold">Haz clic para subir</span>
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG, PDF</p>
                    </div>
                  )}
                  <Input
                    id="proof-upload"
                    type="file"
                    className="hidden"
                    onChange={handleFileChange}
                    accept="image/*,application/pdf"
                  />
                </label>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" variant="secondary" onClick={onSelectTransfer} disabled={!proofFile}>
              Finalizar y Enviar para Confirmación
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
