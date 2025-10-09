"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, Settings, MoveUp, MoveDown } from "lucide-react";
import { toast } from "sonner";
import { useCustomizationConfig } from "@/hooks/use-customization-config";
import { useProducts } from "@/hooks/use-products";
import type { ProductCustomizationConfig, CustomizationField } from "@/lib/schemas";

interface CustomizationConfigWithProduct {
  _id: string;
  productId: {
    _id: string;
    name: string;
    sku: string;
  };
  isCustomizable: boolean;
  fields: CustomizationField[];
  settings: {
    allowMultipleGroups: boolean;
    maxGroups?: number;
    requireApproval: boolean;
  };
  createdAt: string;
  updatedAt: string;
}
import { useProductsQuery } from "@/hooks/use-products-query";

const fieldTypes = [
  { value: "text", label: "Texto" },
  { value: "textarea", label: "Área de texto" },
  { value: "select", label: "Selección" },
  { value: "checkbox", label: "Casilla de verificación" },
  { value: "file", label: "Archivo" },
  { value: "color", label: "Color" },
  { value: "number", label: "Número" },
];

export default function CustomizationConfigPage() {
  const { configs, loading, error, createConfig, updateConfig, deleteConfig } = useCustomizationConfig();
  const { data: productsData, isLoading } = useProductsQuery();
  const products = productsData?.products || [];
  const configsWithProducts = configs as unknown as CustomizationConfigWithProduct[];
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<CustomizationConfigWithProduct | null>(null);
  const [newConfig, setNewConfig] = useState<Partial<ProductCustomizationConfig>>({
    isCustomizable: false,
    fields: [],
    settings: {
      allowMultipleGroups: true,
      requireApproval: false,
    },
  });

  const handleCreateConfig = async () => {
    if (!newConfig.productId) {
      toast.error("Selecciona un producto");
      return;
    }

    try {
      await createConfig(newConfig as ProductCustomizationConfig);
      toast.success("Configuración creada correctamente");
      setIsCreateDialogOpen(false);
      setNewConfig({
        isCustomizable: false,
        fields: [],
        settings: {
          allowMultipleGroups: true,
          requireApproval: false,
        },
      });
    } catch (error) {
      toast.error("Error al crear la configuración");
    }
  };

  const handleUpdateConfig = async (id: string, updates: Partial<ProductCustomizationConfig>) => {
    try {
      await updateConfig(id, updates);
      toast.success("Configuración actualizada correctamente");
    } catch (error) {
      toast.error("Error al actualizar la configuración");
    }
  };

  const handleDeleteConfig = async (id: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta configuración?")) {
      try {
        await deleteConfig(id);
        toast.success("Configuración eliminada correctamente");
      } catch (error) {
        toast.error("Error al eliminar la configuración");
      }
    }
  };

  const addField = () => {
    const newField: CustomizationField = {
      id: `field_${Date.now()}`,
      name: "",
      type: "text",
      label: "",
      required: false,
      order: newConfig.fields?.length || 0,
    };
    setNewConfig(prev => ({
      ...prev,
      fields: [...(prev.fields || []), newField],
    }));
  };

  const updateField = (index: number, updates: Partial<CustomizationField>) => {
    setNewConfig(prev => ({
      ...prev,
      fields: prev.fields?.map((field, i) => 
        i === index ? { ...field, ...updates } : field
      ) || [],
    }));
  };

  const removeField = (index: number) => {
    setNewConfig(prev => ({
      ...prev,
      fields: prev.fields?.filter((_, i) => i !== index) || [],
    }));
  };

  const moveField = (index: number, direction: 'up' | 'down') => {
    const fields = [...(newConfig.fields || [])];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex >= 0 && newIndex < fields.length) {
      [fields[index], fields[newIndex]] = [fields[newIndex], fields[index]];
      // Actualizar el orden
      fields.forEach((field, i) => {
        field.order = i;
      });
      
      setNewConfig(prev => ({
        ...prev,
        fields,
      }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Configuración de Personalización</h1>
          <p className="text-muted-foreground">
            Configura qué productos pueden ser personalizados y qué campos estarán disponibles
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Configuración
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Crear Configuración de Personalización</DialogTitle>
              <DialogDescription>
                Configura los campos de personalización para un producto específico
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="productId">Producto</Label>
                  <Select
                    value={newConfig.productId || ""}
                    onValueChange={(value) => setNewConfig(prev => ({ ...prev, productId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un producto" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product: any) => (
                        <SelectItem key={product._id} value={product._id}>
                          {product.name} ({product.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isCustomizable"
                    checked={newConfig.isCustomizable}
                    onCheckedChange={(checked) => setNewConfig(prev => ({ ...prev, isCustomizable: checked }))}
                  />
                  <Label htmlFor="isCustomizable">Permitir personalización</Label>
                </div>
              </div>

              {newConfig.isCustomizable && (
                <>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold">Campos de Personalización</h3>
                      <Button onClick={addField} size="sm">
                        <Plus className="mr-2 h-4 w-4" />
                        Agregar Campo
                      </Button>
                    </div>

                    {newConfig.fields?.map((field, index) => (
                      <Card key={field.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-4">
                            <h4 className="font-medium">Campo {index + 1}</h4>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => moveField(index, 'up')}
                                disabled={index === 0}
                              >
                                <MoveUp className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => moveField(index, 'down')}
                                disabled={index === (newConfig.fields?.length || 0) - 1}
                              >
                                <MoveDown className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => removeField(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor={`field-name-${index}`}>Nombre del campo</Label>
                              <Input
                                id={`field-name-${index}`}
                                value={field.name}
                                onChange={(e) => updateField(index, { name: e.target.value })}
                                placeholder="ej: logo_text"
                              />
                            </div>
                            <div>
                              <Label htmlFor={`field-type-${index}`}>Tipo</Label>
                              <Select
                                value={field.type}
                                onValueChange={(value) => updateField(index, { type: value as any })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {fieldTypes.map((type) => (
                                    <SelectItem key={type.value} value={type.value}>
                                      {type.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor={`field-label-${index}`}>Etiqueta</Label>
                              <Input
                                id={`field-label-${index}`}
                                value={field.label}
                                onChange={(e) => updateField(index, { label: e.target.value })}
                                placeholder="ej: Texto del Logo"
                              />
                            </div>
                            <div>
                              <Label htmlFor={`field-placeholder-${index}`}>Placeholder</Label>
                              <Input
                                id={`field-placeholder-${index}`}
                                value={field.placeholder || ""}
                                onChange={(e) => updateField(index, { placeholder: e.target.value })}
                                placeholder="ej: Ingresa el texto del logo"
                              />
                            </div>
                          </div>

                          <div className="flex items-center space-x-4 mt-4">
                            <div className="flex items-center space-x-2">
                              <Switch
                                id={`field-required-${index}`}
                                checked={field.required}
                                onCheckedChange={(checked) => updateField(index, { required: checked })}
                              />
                              <Label htmlFor={`field-required-${index}`}>Requerido</Label>
                            </div>
                          </div>

                          {field.type === 'select' && (
                            <div className="mt-4">
                              <Label>Opciones (una por línea)</Label>
                              <Textarea
                                value={field.options?.join('\n') || ''}
                                onChange={(e) => updateField(index, { 
                                  options: e.target.value.split('\n').filter(opt => opt.trim()) 
                                })}
                                placeholder="Opción 1&#10;Opción 2&#10;Opción 3"
                                rows={3}
                              />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Configuraciones Adicionales</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="allowMultipleGroups"
                          checked={newConfig.settings?.allowMultipleGroups || false}
                        onCheckedChange={(checked) => setNewConfig(prev => ({
                          ...prev,
                          settings: { 
                            allowMultipleGroups: checked,
                            requireApproval: prev.settings?.requireApproval || false,
                            maxGroups: prev.settings?.maxGroups
                          }
                        }))}
                        />
                        <Label htmlFor="allowMultipleGroups">Permitir múltiples grupos</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="requireApproval"
                          checked={newConfig.settings?.requireApproval || false}
                        onCheckedChange={(checked) => setNewConfig(prev => ({
                          ...prev,
                          settings: { 
                            allowMultipleGroups: prev.settings?.allowMultipleGroups || true,
                            requireApproval: checked,
                            maxGroups: prev.settings?.maxGroups
                          }
                        }))}
                        />
                        <Label htmlFor="requireApproval">Requiere aprobación</Label>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateConfig}>
                  Crear Configuración
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {configsWithProducts.map((config) => (
          <Card key={config._id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    {config.productId?.name || 'Producto no encontrado'}
                  </CardTitle>
                  <CardDescription>
                    SKU: {config.productId?.sku || 'N/A'}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={config.isCustomizable ? "default" : "secondary"}>
                    {config.isCustomizable ? "Personalizable" : "No personalizable"}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingConfig(config)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteConfig(config._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {config.isCustomizable && (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Campos de Personalización ({config.fields.length})</h4>
                    <div className="space-y-2">
                      {config.fields.map((field, index) => (
                        <div key={field.id} className="flex items-center justify-between p-2 bg-muted rounded">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{index + 1}.</span>
                            <span>{field.label}</span>
                            <Badge variant="outline" className="text-xs">
                              {fieldTypes.find(t => t.value === field.type)?.label}
                            </Badge>
                            {field.required && (
                              <Badge variant="destructive" className="text-xs">
                                Requerido
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Múltiples grupos:</span> {config.settings.allowMultipleGroups ? 'Sí' : 'No'}
                    </div>
                    <div>
                      <span className="font-medium">Requiere aprobación:</span> {config.settings.requireApproval ? 'Sí' : 'No'}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {configsWithProducts.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Settings className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No hay configuraciones</h3>
            <p className="text-muted-foreground mb-4">
              Crea tu primera configuración de personalización para un producto
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Crear Configuración
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
