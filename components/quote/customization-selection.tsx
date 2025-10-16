"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCustomizationConfig, type CustomizationField } from "@/hooks/use-customization-config";
import { useQuoteStore } from "@/stores/quote-store";
import { Loader2, Info, Save, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import cotizadorClient from "@/services/api.service";

interface CustomizationSelectionProps {
  token: string;
}

export function CustomizationSelection({ token }: CustomizationSelectionProps) {
  const { fields, loading, error } = useCustomizationConfig();
  const { selectedProductIds, customizationValues, setCustomizationValues } =
    useQuoteStore();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccessfully, setSavedSuccessfully] = useState(false);

  const handleFieldChange = (fieldId: string, value: any) => {
    setSavedSuccessfully(false);
    setCustomizationValues({
      ...customizationValues,
      [fieldId]: value,
    });
  };

  const handleSaveCustomization = async () => {
    try {
      setIsSaving(true);
      setSavedSuccessfully(false);

      await cotizadorClient.patch(`/cart/${token}/customization`, {
        selectedProductIds,
        customizationValues,
      });

      setSavedSuccessfully(true);
      toast({
        title: "Personalización guardada",
        description: "Los valores de personalización se han guardado correctamente.",
      });
    } catch (err) {
      console.error("Error al guardar personalización:", err);
      toast({
        title: "Error",
        description: "No se pudo guardar la personalización. Intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">
              Cargando opciones de personalización...
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2 text-destructive">
              Error al cargar campos de personalización
            </h3>
            <p className="text-muted-foreground">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const renderField = (field: CustomizationField) => {
    const value = customizationValues[field.id] || "";

    switch (field.type) {
      case "text":
        return (
          <Input
            id={field.id}
            type="text"
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.description || `Ingresa ${field.displayName.toLowerCase()}`}
            required={field.isRequired}
            maxLength={field.maxLength || undefined}
          />
        );

      case "number":
        return (
          <Input
            id={field.id}
            type="number"
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.description || `Ingresa ${field.displayName.toLowerCase()}`}
            required={field.isRequired}
            min={field.minValue || undefined}
            max={field.maxValue || undefined}
          />
        );

      case "textarea":
        return (
          <Textarea
            id={field.id}
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.description || `Ingresa ${field.displayName.toLowerCase()}`}
            required={field.isRequired}
            maxLength={field.maxLength || undefined}
            rows={4}
          />
        );

      case "select":
        return (
          <Select
            value={value}
            onValueChange={(newValue) => handleFieldChange(field.id, newValue)}
            required={field.isRequired}
          >
            <SelectTrigger id={field.id}>
              <SelectValue placeholder={`Selecciona ${field.displayName.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {field.options && Array.isArray(field.options) ? (
                field.options.map((option: string, index: number) => (
                  <SelectItem key={index} value={option}>
                    {option}
                  </SelectItem>
                ))
              ) : (
                <SelectItem value="no-options" disabled>
                  No hay opciones disponibles
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        );

      case "checkbox":
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={field.id}
              checked={value === true || value === "true"}
              onCheckedChange={(checked) =>
                handleFieldChange(field.id, checked)
              }
            />
            <Label
              htmlFor={field.id}
              className="text-sm font-normal cursor-pointer"
            >
              {field.description || "Sí"}
            </Label>
          </div>
        );

      default:
        return (
          <Input
            id={field.id}
            type="text"
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.description}
            required={field.isRequired}
          />
        );
    }
  };

  const activeFields = fields.filter((field) => field.isActive);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personalización de Productos</CardTitle>
        <CardDescription>
          Completa los campos de personalización para los{" "}
          {selectedProductIds.length} producto(s) seleccionado(s).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Información de productos seleccionados */}
          {selectedProductIds.length === 0 && (
            <div className="flex items-center gap-2 p-4 bg-amber-50 border border-amber-200 rounded-md">
              <Info className="h-5 w-5 text-amber-600 flex-shrink-0" />
              <p className="text-sm text-amber-800">
                No has seleccionado ningún producto. Por favor, regresa al paso
                anterior para seleccionar productos.
              </p>
            </div>
          )}

          {/* Formulario de campos */}
          {activeFields.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg mb-2">
                No hay campos de personalización disponibles
              </p>
              <p className="text-sm text-muted-foreground">
                Contacta al administrador para configurar opciones de
                personalización.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeFields.map((field) => (
                <div key={field.id} className="space-y-2">
                  <Label htmlFor={field.id} className="text-sm font-medium">
                    {field.displayName}
                    {field.isRequired && (
                      <span className="text-destructive ml-1">*</span>
                    )}
                  </Label>
                  {renderField(field)}
                  {field.description && field.type !== "checkbox" && (
                    <p className="text-xs text-muted-foreground">
                      {field.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center border-t pt-6">
        <div className="text-sm text-muted-foreground">
          {savedSuccessfully ? (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              <span className="font-medium">Guardado correctamente</span>
            </div>
          ) : (
            <span>
              {Object.keys(customizationValues).length} campo(s) completado(s)
            </span>
          )}
        </div>
        <Button
          onClick={handleSaveCustomization}
          disabled={
            isSaving ||
            selectedProductIds.length === 0 ||
            Object.keys(customizationValues).length === 0
          }
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Guardar Personalización
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

