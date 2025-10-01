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
import { Plus, Edit, Trash2, CreditCard, Banknote, Receipt } from "lucide-react";
import { toast } from "sonner";

interface PaymentMethod {
  _id: string;
  name: string;
  type: 'webpay' | 'transfer' | 'check';
  displayName: string;
  icon: string;
  isActive: boolean;
  requiresProof: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

const iconMap = {
  webpay: CreditCard,
  transfer: Banknote,
  check: Receipt,
};

const typeLabels = {
  webpay: 'Webpay',
  transfer: 'Transferencia',
  check: 'Cheque',
};

export default function PaymentMethodsPage() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'webpay' as 'webpay' | 'transfer' | 'check',
    displayName: '',
    icon: 'CreditCard',
    isActive: true,
    requiresProof: false,
    sortOrder: 0,
  });

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      const response = await fetch('/api/payment-methods');
      if (response.ok) {
        const data = await response.json();
        setPaymentMethods(data);
      } else {
        toast.error('Error al cargar los métodos de pago');
      }
    } catch (error) {
      toast.error('Error al cargar los métodos de pago');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingMethod 
        ? `/api/payment-methods/${editingMethod._id}`
        : '/api/payment-methods';
      
      const method = editingMethod ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success(editingMethod ? 'Método actualizado correctamente' : 'Método creado correctamente');
        setIsDialogOpen(false);
        setEditingMethod(null);
        resetForm();
        fetchPaymentMethods();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al guardar el método');
      }
    } catch (error) {
      toast.error('Error al guardar el método');
    }
  };

  const handleEdit = (method: PaymentMethod) => {
    setEditingMethod(method);
    setFormData({
      name: method.name,
      type: method.type,
      displayName: method.displayName,
      icon: method.icon,
      isActive: method.isActive,
      requiresProof: method.requiresProof,
      sortOrder: method.sortOrder,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este método de pago?')) {
      return;
    }

    try {
      const response = await fetch(`/api/payment-methods/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Método eliminado correctamente');
        fetchPaymentMethods();
      } else {
        toast.error('Error al eliminar el método');
      }
    } catch (error) {
      toast.error('Error al eliminar el método');
    }
  };

  const toggleActive = async (method: PaymentMethod) => {
    try {
      const response = await fetch(`/api/payment-methods/${method._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...method,
          isActive: !method.isActive,
        }),
      });

      if (response.ok) {
        toast.success('Estado actualizado correctamente');
        fetchPaymentMethods();
      } else {
        toast.error('Error al actualizar el estado');
      }
    } catch (error) {
      toast.error('Error al actualizar el estado');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'webpay',
      displayName: '',
      icon: 'CreditCard',
      isActive: true,
      requiresProof: false,
      sortOrder: 0,
    });
  };

  const openCreateDialog = () => {
    setEditingMethod(null);
    resetForm();
    setIsDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Cargando métodos de pago...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Métodos de Pago</h1>
          <p className="text-gray-600">Gestiona los métodos de pago disponibles para tus clientes</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchPaymentMethods}>
            Actualizar
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog}>
                <Plus className="w-4 h-4 mr-2" />
                Nuevo Método
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingMethod ? 'Editar Método de Pago' : 'Nuevo Método de Pago'}
              </DialogTitle>
              <DialogDescription>
                {editingMethod 
                  ? 'Modifica los datos del método de pago'
                  : 'Agrega un nuevo método de pago al sistema'
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre interno</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="webpay, transfer, check"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="type">Tipo</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: 'webpay' | 'transfer' | 'check') => 
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="webpay">Webpay</SelectItem>
                    <SelectItem value="transfer">Transferencia</SelectItem>
                    <SelectItem value="check">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="displayName">Nombre de visualización</Label>
                <Input
                  id="displayName"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  placeholder="Pago con Tarjeta (Webpay)"
                  required
                />
              </div>


              <div className="space-y-2">
                <Label htmlFor="icon">Icono</Label>
                <Input
                  id="icon"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  placeholder="CreditCard, Banknote, Receipt"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sortOrder">Orden de visualización</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label htmlFor="isActive">Activo</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="requiresProof"
                  checked={formData.requiresProof}
                  onCheckedChange={(checked) => setFormData({ ...formData, requiresProof: checked })}
                />
                <Label htmlFor="requiresProof">Requiere comprobante</Label>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingMethod ? 'Actualizar' : 'Crear'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700 mb-1">Total Métodos</p>
              <p className="text-3xl font-bold text-blue-900">{paymentMethods.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-6 border border-emerald-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-emerald-700 mb-1">Activos</p>
              <p className="text-3xl font-bold text-emerald-900">
                {paymentMethods.filter(m => m.isActive).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700 mb-1">Inactivos</p>
              <p className="text-3xl font-bold text-slate-900">
                {paymentMethods.filter(m => !m.isActive).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-slate-500 rounded-xl flex items-center justify-center">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-slate-400 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {paymentMethods.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay métodos de pago</h3>
              <p className="text-gray-500 mb-4">Ejecuta el script de inicialización para crear los métodos por defecto</p>
              <div className="space-y-2">
                <code className="block bg-gray-100 p-2 rounded text-sm">pnpm run init-payment-methods</code>
                <Button onClick={openCreateDialog}>
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Método Manualmente
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {paymentMethods.map((method) => {
              const IconComponent = iconMap[method.type];
              
              return (
                <div 
                  key={method._id} 
                  className={`group bg-white rounded-lg border transition-all duration-200 hover:shadow-md ${
                    method.isActive 
                      ? "border-emerald-200 hover:border-emerald-300" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          method.isActive 
                            ? "bg-emerald-100" 
                            : "bg-gray-100"
                        }`}>
                          <IconComponent className={`w-5 h-5 ${
                            method.isActive 
                              ? "text-emerald-600" 
                              : "text-gray-400"
                          }`} />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{method.displayName}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              method.isActive 
                                ? "bg-emerald-100 text-emerald-800" 
                                : "bg-gray-100 text-gray-600"
                            }`}>
                              {method.isActive ? "Activo" : "Inactivo"}
                            </span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {typeLabels[method.type]}
                            </span>
                            {method.requiresProof && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                                Requiere comprobante
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={method.isActive}
                            onCheckedChange={() => toggleActive(method)}
                          />
                        </div>
                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(method)}
                            className="h-8 w-8 p-0"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(method._id)}
                            className="h-8 w-8 p-0 text-red-600 hover:bg-red-50 hover:border-red-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">ID:</span>
                          <span className="ml-1 font-mono text-gray-700">{method.name}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Orden:</span>
                          <span className="ml-1 font-semibold text-gray-700">{method.sortOrder}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Icono:</span>
                          <span className="ml-1 font-mono text-gray-700">{method.icon}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
