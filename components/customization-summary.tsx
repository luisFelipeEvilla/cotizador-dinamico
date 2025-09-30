"use client"

import type { CustomizationGroup, CustomizationSettings, QuoteItem } from "@/lib/types"
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { Check, Edit, Package } from "lucide-react"

interface CustomizationSummaryProps {
  groups: CustomizationGroup[]
  unGroupedItems: QuoteItem[]
  items: QuoteItem[]
  onConfirm: () => void
  onEdit: (groupId: string) => void
}

export function CustomizationSummary({ groups, unGroupedItems, items, onConfirm, onEdit }: CustomizationSummaryProps) {
  const getItemById = (id: string) => items.find((item) => item.id === id)

  const getDimensionText = (settings: CustomizationSettings) => {
    if (settings.dimensionPreset === "personalizado") {
      return `Personalizado (${settings.customWidth || 0}cm x ${settings.customHeight || 0}cm)`
    }
    const presets: { [key: string]: string } = {
      bolsillo: "Bolsillo (hasta 8x8 cm)",
      pecho: "Pecho (hasta 12x12 cm)",
      espalda: "Espalda (hasta 25x35 cm)",
    }
    return settings.dimensionPreset ? presets[settings.dimensionPreset] : "No especificado"
  }

  const formatPositionText = (position?: string) => {
    if (!position) return "No especificada"
    return position
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  return (
    <div className="w-full space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Resumen de Personalización</h1>
        <p className="text-muted-foreground">Por favor, revisa y confirma la configuración de tu pedido.</p>
      </div>

      {groups.map((group, index) => (
        <Card key={group.id}>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>
                Grupo Personalizado {index + 1}: {group.settings.type === "embroidery" ? "Bordado" : "Estampado"}
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={() => onEdit(group.id)}>
                <Edit className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid md:grid-cols-[150px_1fr] gap-6">
            <div>
              {group.settings.logoPreview && (
                <Image
                  src={group.settings.logoPreview || "/placeholder.svg"}
                  alt="Logo del grupo"
                  width={150}
                  height={150}
                  className="rounded-md border object-contain"
                />
              )}
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold">Productos en este grupo:</h4>
                <ul className="list-disc list-inside text-muted-foreground">
                  {group.productIds.map((id) => (
                    <li key={id}>{getItemById(id)?.name}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold">Configuración:</h4>
                <ul className="list-disc list-inside text-muted-foreground">
                  <li>Tipo: {group.settings.type === "embroidery" ? "Bordado" : "Estampado"}</li>
                  <li>Posición: {formatPositionText(group.settings.position)}</li>
                  <li>Dimensiones: {getDimensionText(group.settings)}</li>
                  {group.settings.type === "embroidery" && (
                    <>
                      <li>Color de Hilo: {group.settings.threadColor || "No especificado"}</li>
                      <li>Tipo de Hilo: {group.settings.threadType || "No especificado"}</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {unGroupedItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-6 h-6" />
              Productos sin Personalización
            </CardTitle>
            <CardDescription>Estos productos se añadirán a tu pedido sin estampado ni bordado.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside text-muted-foreground">
              {unGroupedItems.map((item) => (
                <li key={item.id}>{item.name}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardFooter className="p-6">
          <Button className="w-full" size="lg" onClick={onConfirm}>
            <Check className="mr-2 h-5 w-5" />
            Confirmar Pedido y Continuar al Pago
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
