"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { UploadCloud, Palette } from "lucide-react";
import Image from "next/image";
import { useCustomizationConfig } from "@/hooks/use-customization-config";
import type { CustomizationField } from "@/lib/schemas";

interface DynamicCustomizationFormProps {
  productIds: string[];
  onComplete: (customizationData: Record<string, any>) => void;
  onCancel: () => void;
}

export function DynamicCustomizationForm({ 
  productIds, 
  onComplete, 
  onCancel 
}: DynamicCustomizationFormProps) {
  const { configs, loading } = useCustomizationConfig();
  const [customizationData, setCustomizationData] = useState<Record<string, any>>({});
  const [availableConfigs, setAvailableConfigs] = useState<any[]>([]);  

  useEffect(() => {
    // Filtrar configuraciones que aplican a los productos seleccionados

    console.log("configs", configs);
    console.log("productIds", productIds);
    console.log("productIds type:", typeof productIds);
    console.log("productIds length:", productIds?.length);
    console.log("productIds content:", JSON.stringify(productIds));
    
    // Filtrar valores undefined del array
    const validProductIds = productIds.filter(id => id !== undefined && id !== null);
    console.log("validProductIds after filtering:", validProductIds);
    
    // const relevantConfigs = configs.filter(config => 
    //   validProductIds.includes(config.productId) && config.isCustomizable
    // );
    setAvailableConfigs(configs);
  }, [configs, productIds]);

  const handleFieldChange = (fieldId: string, value: any) => {
    setCustomizationData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  const handleFileChange = (fieldId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleFieldChange(fieldId, {
          file,
          preview: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const renderField = (field: CustomizationField, productName: string) => {
    const fieldId = `${field.id}_${productName}`;
    const value = customizationData[fieldId];

    switch (field.type) {
      case 'text':
        return (
          <div key={fieldId} className="space-y-2">
            <Label htmlFor={fieldId}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id={fieldId}
              value={value || ''}
              onChange={(e) => handleFieldChange(fieldId, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
            />
          </div>
        );

      case 'textarea':
        return (
          <div key={fieldId} className="space-y-2">
            <Label htmlFor={fieldId}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Textarea
              id={fieldId}
              value={value || ''}
              onChange={(e) => handleFieldChange(fieldId, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
              rows={3}
            />
          </div>
        );

      case 'select':
        return (
          <div key={fieldId} className="space-y-2">
            <Label htmlFor={fieldId}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Select
              value={value || ''}
              onValueChange={(val) => handleFieldChange(fieldId, val)}
            >
              <SelectTrigger>
                <SelectValue placeholder={field.placeholder || `Selecciona ${field.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'checkbox':
        return (
          <div key={fieldId} className="flex items-center space-x-2">
            <Checkbox
              id={fieldId}
              checked={value || false}
              onCheckedChange={(checked) => handleFieldChange(fieldId, checked)}
            />
            <Label htmlFor={fieldId}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
          </div>
        );

      case 'file':
        return (
          <div key={fieldId} className="space-y-2">
            <Label htmlFor={fieldId}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor={fieldId}
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
              >
                {value?.preview ? (
                  <Image
                    src={value.preview}
                    alt="Vista previa"
                    width={100}
                    height={100}
                    className="object-contain h-full p-2 rounded"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    <UploadCloud className="w-6 h-6 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">Haz clic para subir</p>
                  </div>
                )}
                <Input
                  id={fieldId}
                  type="file"
                  className="hidden"
                  onChange={(e) => handleFileChange(fieldId, e)}
                  accept="image/*"
                />
              </label>
            </div>
          </div>
        );

      case 'color':
        return (
          <div key={fieldId} className="space-y-2">
            <Label htmlFor={fieldId}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <div className="flex items-center space-x-2">
              <Input
                id={fieldId}
                type="color"
                value={value || '#000000'}
                onChange={(e) => handleFieldChange(fieldId, e.target.value)}
                className="w-16 h-10 p-1 border rounded"
              />
              <Input
                value={value || '#000000'}
                onChange={(e) => handleFieldChange(fieldId, e.target.value)}
                placeholder="#000000"
                className="flex-1"
              />
            </div>
          </div>
        );

      case 'number':
        return (
          <div key={fieldId} className="space-y-2">
            <Label htmlFor={fieldId}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id={fieldId}
              type="number"
              value={value || ''}
              onChange={(e) => handleFieldChange(fieldId, Number(e.target.value))}
              placeholder={field.placeholder}
              required={field.required}
              min={field.validation?.min}
              max={field.validation?.max}
            />
          </div>
        );

      default:
        return null;
    }
  };

  const handleSave = () => {
    // Validar campos requeridos
    const requiredFields: string[] = [];
    availableConfigs.forEach(config => {
      config.fields.forEach((field: CustomizationField) => {
        if (field.required) {
          const fieldId = `${field.id}_${config.productId}`;
          if (!customizationData[fieldId]) {
            requiredFields.push(field.label);
          }
        }
      });
    });

    if (requiredFields.length > 0) {
      alert(`Por favor completa los campos requeridos: ${requiredFields.join(', ')}`);
      return;
    }

    onComplete(customizationData);
  };

  if (loading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  // Filtrar valores undefined del array
  const validProductIds = productIds.filter(id => id !== undefined && id !== null);
  
  if (validProductIds.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl">No hay productos seleccionados</CardTitle>
          <CardDescription>
            Por favor selecciona al menos un producto para personalizar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onCancel} className="w-full">
            Volver
          </Button>
        </CardContent>
      </Card>
    );
  }

  console.log("configs", configs);

  console.log("availableConfigs", availableConfigs);
  console.log("customizationData", customizationData);

  if (availableConfigs.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl">Personalización No Disponible</CardTitle>
          <CardDescription>
            Los productos seleccionados no tienen configuración de personalización habilitada.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onCancel} className="w-full">
            Continuar sin Personalización
          </Button>
        </CardContent>
      </Card>
    );
  }



  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center gap-2">
          <Palette className="h-6 w-6" />
          Configurar Personalización
        </CardTitle>
        <CardDescription>
          Personaliza los productos seleccionados según las opciones disponibles
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {availableConfigs.map((config) => (
          <div key={config._id} className="space-y-4 p-4 border rounded-lg">
            <h3 className="text-lg font-semibold">{config.productId?.name}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {config.fields
                .sort((a: CustomizationField, b: CustomizationField) => a.order - b.order)
                .map((field: CustomizationField) => 
                  renderField(field, config.productId?.name || '')
                )}
            </div>
          </div>
        ))}
      </CardContent>
      <CardContent className="pt-0">
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>
            Guardar Personalización
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
