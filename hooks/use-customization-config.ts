import { useState, useEffect } from 'react';
import type { ProductCustomizationConfig, CustomizationField } from '@/lib/schemas';

interface CustomizationConfigWithId extends ProductCustomizationConfig {
  _id: string;
}

interface UseCustomizationConfigReturn {
  configs: CustomizationConfigWithId[];
  loading: boolean;
  error: string | null;
  createConfig: (config: Omit<ProductCustomizationConfig, '_id'>) => Promise<void>;
  updateConfig: (id: string, config: Partial<ProductCustomizationConfig>) => Promise<void>;
  deleteConfig: (id: string) => Promise<void>;
  getConfigByProductId: (productId: string) => CustomizationConfigWithId | undefined;
}

export function useCustomizationConfig(): UseCustomizationConfigReturn {
  const [configs, setConfigs] = useState<CustomizationConfigWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfigs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/customization-config'); 
      
      if (!response.ok) {
        throw new Error('Error al cargar las configuraciones');
      }
      
      const data = await response.json();
      setConfigs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const createConfig = async (config: Omit<ProductCustomizationConfig, '_id'>) => {
    try {
      const response = await fetch('/api/customization-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al crear la configuración');
      }

      const newConfig = await response.json();
      setConfigs(prev => [newConfig, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    }
  };

  const updateConfig = async (id: string, config: Partial<ProductCustomizationConfig>) => {
    try {
      const response = await fetch(`/api/customization-config/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al actualizar la configuración');
      }

      const updatedConfig = await response.json();
      setConfigs(prev => 
        prev.map(config => config._id === id ? updatedConfig : config)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    }
  };

  const deleteConfig = async (id: string) => {
    try {
      const response = await fetch(`/api/customization-config/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al eliminar la configuración');
      }

      setConfigs(prev => prev.filter(config => config._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    }
  };

  const getConfigByProductId = (productId: string): CustomizationConfigWithId | undefined => {
    return configs.find(config => config.productId === productId);
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  return {
    configs,
    loading,
    error,
    createConfig,
    updateConfig,
    deleteConfig,
    getConfigByProductId,
  };
}
