"use client"

import { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CreditCard, Loader2, QrCode } from "lucide-react"
import Image from "next/image"

function PaymentSimulationContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)

  const total = Number.parseFloat(searchParams.get("total") || "0")
  const returnUrl = searchParams.get("returnUrl") || "/"

  const handleCardPayment = (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setTimeout(() => {
      router.push(`${returnUrl}?payment=success`)
    }, 2500)
  }

  const handleTabChange = (value: string) => {
    if (value === "onepay") {
      // No need to set loading state, the tab content is the loader
      setTimeout(() => {
        router.push(`${returnUrl}?payment=success`)
      }, 2500)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4">
      <div className="w-full max-w-lg">
        <div className="flex justify-between items-center mb-6 px-2">
          <Image
            src="https://www.transbankdevelopers.cl/public/library/img/svg/logo_webpay_plus.svg"
            alt="Webpay Logo"
            width={140}
            height={40}
          />
        </div>

        <Card className="w-full shadow-lg">
          <CardHeader className="text-center">
            <p className="text-sm text-muted-foreground">Estás pagando en:</p>
            <p className="text-xl font-semibold">Cotizador Pro</p>
            <p className="text-3xl font-bold text-purple-800">${total.toLocaleString("es-CL")}</p>
          </CardHeader>
          <Tabs defaultValue="card" onValueChange={handleTabChange}>
            <CardContent>
              <p className="font-semibold mb-2">Selecciona tu medio de pago:</p>
              <TabsList className="grid w-full grid-cols-2 h-auto">
                <TabsTrigger
                  value="card"
                  className="flex flex-col gap-2 p-4 h-full data-[state=active]:border-purple-600 data-[state=active]:shadow-md"
                >
                  <CreditCard className="h-6 w-6" />
                  <span className="font-semibold">Tarjetas</span>
                  <span className="text-xs text-muted-foreground">Crédito, Débito, Prepago</span>
                </TabsTrigger>
                <TabsTrigger
                  value="onepay"
                  className="flex flex-col gap-2 p-4 h-full data-[state=active]:border-purple-600 data-[state=active]:shadow-md"
                >
                  <QrCode className="h-6 w-6" />
                  <span className="font-semibold">Onepay</span>
                  <span className="text-xs text-muted-foreground">y otras billeteras digitales</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="card" className="mt-6">
                <form onSubmit={handleCardPayment}>
                  <div className="space-y-4">
                    <h3 className="font-semibold">Ingresa los datos de tu tarjeta:</h3>
                    <div className="space-y-2">
                      <Label htmlFor="card-number">Número de tarjeta</Label>
                      <Input id="card-number" placeholder="**** **** **** 1234" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="expiry-date">Fecha de expiración</Label>
                        <Input id="expiry-date" placeholder="MM/AA" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cvc">CVC</Label>
                        <Input id="cvc" placeholder="123" required />
                      </div>
                    </div>
                  </div>
                  <Button className="w-full mt-6 bg-purple-700 hover:bg-purple-800" type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Continuar
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="onepay" className="mt-6 text-center">
                <div className="flex flex-col items-center justify-center p-8 border rounded-lg">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-700 mb-4" />
                  <p className="font-semibold">Procesando pago con Onepay...</p>
                  <p className="text-sm text-muted-foreground">Serás redirigido en un momento.</p>
                </div>
              </TabsContent>
            </CardContent>
            <CardFooter className="flex-col items-center gap-2">
              <Button variant="link" className="text-sm text-muted-foreground">
                Anular compra y volver
              </Button>
            </CardFooter>
          </Tabs>
        </Card>
      </div>
    </div>
  )
}

export default function PaymentSimulationPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <PaymentSimulationContent />
    </Suspense>
  )
}
