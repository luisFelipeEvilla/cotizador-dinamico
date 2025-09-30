"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UploadCloud } from "lucide-react"
import Image from "next/image"
import type { CustomizationSettings } from "@/lib/types"

interface GroupCustomizationFormProps {
  onComplete: (settings: CustomizationSettings) => void
  onCancel: () => void
}

export function GroupCustomizationForm({ onComplete, onCancel }: GroupCustomizationFormProps) {
  const [settings, setSettings] = useState<CustomizationSettings>({
    logoFile: null,
    logoPreview: null,
    type: "print",
    position: "pecho-izquierdo",
    dimensionPreset: "pecho",
    customWidth: undefined,
    customHeight: undefined,
  })

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setSettings((prev) => ({
          ...prev,
          logoFile: file,
          logoPreview: reader.result as string,
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = () => {
    onComplete(settings)
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Configurar Personalización del Grupo</CardTitle>
        <CardDescription>Aplica estas opciones a los productos seleccionados.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="logo-upload">Sube tu Logotipo</Label>
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="logo-upload"
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
            >
              {settings.logoPreview ? (
                <Image
                  src={settings.logoPreview || "/placeholder.svg"}
                  alt="Vista previa del logo"
                  width={150}
                  height={150}
                  className="object-contain h-full"
                />
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <UploadCloud className="w-10 h-10 mb-3 text-gray-400" />
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">Haz clic para subir</span> o arrastra y suelta
                  </p>
                </div>
              )}
              <Input id="logo-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Tipo de Personalización</Label>
          <RadioGroup
            value={settings.type}
            className="grid grid-cols-2 gap-4"
            onValueChange={(value: "print" | "embroidery") => setSettings((prev) => ({ ...prev, type: value }))}
          >
            <div>
              <RadioGroupItem value="print" id="print" className="peer sr-only" />
              <Label
                htmlFor="print"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
              >
                Estampar
              </Label>
            </div>
            <div>
              <RadioGroupItem value="embroidery" id="embroidery" className="peer sr-only" />
              <Label
                htmlFor="embroidery"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
              >
                Bordar
              </Label>
            </div>
          </RadioGroup>
        </div>

        {settings.type === "embroidery" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/50">
            <div className="space-y-2">
              <Label htmlFor="thread-color">Color de Hilo</Label>
              <Select
                onValueChange={(value) => setSettings((prev) => ({ ...prev, threadColor: value }))}
                value={settings.threadColor}
              >
                <SelectTrigger id="thread-color">
                  <SelectValue placeholder="Selecciona un color" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="negro">Negro</SelectItem>
                  <SelectItem value="blanco">Blanco</SelectItem>
                  <SelectItem value="rojo">Rojo</SelectItem>
                  <SelectItem value="azul-marino">Azul Marino</SelectItem>
                  <SelectItem value="dorado">Dorado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="thread-type">Tipo de Hilo</Label>
              <Select
                onValueChange={(value) => setSettings((prev) => ({ ...prev, threadType: value }))}
                value={settings.threadType}
              >
                <SelectTrigger id="thread-type">
                  <SelectValue placeholder="Selecciona un tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="poliester">Poliéster (Estándar)</SelectItem>
                  <SelectItem value="algodon">Algodón</SelectItem>
                  <SelectItem value="metalico">Metálico</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="position">Posición del Logo</Label>
            <Select
              onValueChange={(value) => setSettings((prev) => ({ ...prev, position: value }))}
              value={settings.position}
            >
              <SelectTrigger id="position">
                <SelectValue placeholder="Selecciona una posición" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pecho-izquierdo">Pecho Izquierdo</SelectItem>
                <SelectItem value="pecho-derecho">Pecho Derecho</SelectItem>
                <SelectItem value="frente-central">Frente Central</SelectItem>
                <SelectItem value="espalda-superior">Espalda Superior</SelectItem>
                <SelectItem value="manga-izquierda">Manga Izquierda</SelectItem>
                <SelectItem value="manga-derecha">Manga Derecha</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="dimensions">Dimensiones</Label>
            <Select
              onValueChange={(value) => setSettings((prev) => ({ ...prev, dimensionPreset: value }))}
              value={settings.dimensionPreset}
            >
              <SelectTrigger id="dimensions">
                <SelectValue placeholder="Selecciona un tamaño estándar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bolsillo">Bolsillo (hasta 8x8 cm)</SelectItem>
                <SelectItem value="pecho">Pecho (hasta 12x12 cm)</SelectItem>
                <SelectItem value="espalda">Espalda (hasta 25x35 cm)</SelectItem>
                <SelectItem value="personalizado">Personalizado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {settings.dimensionPreset === "personalizado" && (
          <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/50">
            <div className="space-y-2">
              <Label htmlFor="custom-width">Ancho (cm)</Label>
              <Input
                id="custom-width"
                type="number"
                placeholder="e.g., 15"
                value={settings.customWidth || ""}
                onChange={(e) => setSettings((prev) => ({ ...prev, customWidth: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="custom-height">Alto (cm)</Label>
              <Input
                id="custom-height"
                type="number"
                placeholder="e.g., 20"
                value={settings.customHeight || ""}
                onChange={(e) => setSettings((prev) => ({ ...prev, customHeight: Number(e.target.value) }))}
              />
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button onClick={handleSave} disabled={!settings.logoFile}>
          Guardar Configuración del Grupo
        </Button>
      </CardFooter>
    </Card>
  )
}
