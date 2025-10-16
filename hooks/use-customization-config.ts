import { useState, useEffect } from 'react';
import cotizadorClient from '@/services/api.service';

// Tipos basados en la API de NestJS
export interface CustomizationGroup {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  fields?: CustomizationField[];
}

export interface CustomizationField {
  id: string;
  groupId: string;
  name: string;
  displayName: string;
  description?: string;
  type: 'text' | 'number' | 'select' | 'checkbox' | 'textarea';
  options?: any;
  isRequired: boolean;
  isActive: boolean;
  sortOrder: number;
  minValue?: number;
  maxValue?: number;
  maxLength?: number;
  imageConstraints?: any;
  createdAt: string;
  updatedAt: string;
}

interface UseCustomizationConfigReturn {
  groups: CustomizationGroup[];
  fields: CustomizationField[];
  loading: boolean;
  error: string | null;
  fetchGroups: () => Promise<void>;
  fetchFields: () => Promise<void>;
  fetchActiveGroups: () => Promise<void>;
  getFieldsByGroupId: (groupId: string) => CustomizationField[];
}

export function useCustomizationConfig(): UseCustomizationConfigReturn {
  const [groups, setGroups] = useState<CustomizationGroup[]>([]);
  const [fields, setFields] = useState<CustomizationField[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await cotizadorClient.get('/customization-groups');
      setGroups(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveGroups = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await cotizadorClient.get('/customization-groups/active');
      setGroups(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const fetchFields = async () => {
    try {
      setError(null);
      const response = await cotizadorClient.get('/customization-fields');
      setFields(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    }
  };

  const getFieldsByGroupId = (groupId: string): CustomizationField[] => {
    return fields.filter(field => field.groupId === groupId && field.isActive);
  };

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([fetchActiveGroups(), fetchFields()]);
    };
    fetchData();
  }, []);

  return {
    groups,
    fields,
    loading,
    error,
    fetchGroups,
    fetchFields,
    fetchActiveGroups,
    getFieldsByGroupId,
  };
}
