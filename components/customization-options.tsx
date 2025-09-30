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

interface CustomizationOptionsProps {
  onComplete: () => void
}

export function CustomizationOptions({ onComplete }: CustomizationOptionsProps) {
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [customizationType, setCustomizationType] = useState<"print" | "embroidery">("print")

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setLogoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Personaliza tu Pedido</CardTitle>
        <CardDescription>Sube tu logotipo y elige cómo quieres que lo apliquemos a tus productos.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="logo-upload">Sube tu Logotipo</Label>
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="logo-upload"
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
            >
              {logoPreview ? (
                <Image
                  src={logoPreview || "/placeholder.svg"}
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
                  <p className="text-xs text-gray-500">SVG, PNG, JPG (MAX. 800x400px)</p>
                </div>
              )}
              <Input id="logo-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Tipo de Personalización</Label>
          <RadioGroup
            defaultValue="print"
            className="grid grid-cols-2 gap-4"
            onValueChange={(value: "print" | "embroidery") => setCustomizationType(value)}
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

        {customizationType === "embroidery" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/50">
            <div className="space-y-2">
              <Label htmlFor="thread-color">Color de Hilo</Label>
              <Select>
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
              <Select>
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
      </CardContent>
      <CardFooter>
        <Button className="w-full" size="lg" onClick={onComplete} disabled={!logoFile}>
          Continuar al Pago
        </Button>
      </CardFooter>
    </Card>
  )
}
