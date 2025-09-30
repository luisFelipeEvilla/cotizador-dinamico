"use client"

import type { CustomizationGroup, CustomizationSettings, QuoteItem } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import Image from "next/image"
import { Package, Palette, Ruler, MapPin } from "lucide-react"

interface FinalCustomizationDetailsProps {
  groups: CustomizationGroup[]
  unGroupedItems: QuoteItem[]
  items: QuoteItem[]
}

export function FinalCustomizationDetails({ groups, unGroupedItems, items }: FinalCustomizationDetailsProps) {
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

  // No renderizar nada si no hay personalización
  if (groups.length === 0) {
    return null
  }

  return (
    <div className="w-full space-y-6 mt-8 text-left">
      <h3 className="text-xl font-semibold text-center">Resumen de Personalización</h3>

      {groups.map((group, index) => (
        <Card key={group.id} className="bg-muted/50">
          <CardHeader>
            <CardTitle>
              Grupo Personalizado {index + 1}: {group.settings.type === "embroidery" ? "Bordado" : "Estampado"}
            </CardTitle>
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
                <div className="text-muted-foreground space-y-1 mt-1">
                  <p className="flex items-center gap-2">
                    <Palette className="w-4 h-4" /> Tipo:{" "}
                    {group.settings.type === "embroidery" ? "Bordado" : "Estampado"}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Posición: {formatPositionText(group.settings.position)}
                  </p>
                  <p className="flex items-center gap-2">
                    <Ruler className="w-4 h-4" /> Dimensiones: {getDimensionText(group.settings)}
                  </p>
                  {group.settings.type === "embroidery" && (
                    <>
                      <p className="flex items-center gap-2">
                        <Palette className="w-4 h-4" /> Color de Hilo: {group.settings.threadColor || "No especificado"}
                      </p>
                      <p className="flex items-center gap-2">
                        <Palette className="w-4 h-4" /> Tipo de Hilo: {group.settings.threadType || "No especificado"}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {unGroupedItems.length > 0 && (
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-6 h-6" />
              Productos sin Personalización
            </CardTitle>
            <CardDescription>Estos productos se incluyeron en tu pedido sin estampado ni bordado.</CardDescription>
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
    </div>
  )
}
