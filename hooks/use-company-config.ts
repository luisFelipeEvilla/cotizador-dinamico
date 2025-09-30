import { useState, useEffect } from 'react';
import { CompanyConfig } from '@/lib/types';

const defaultConfig: CompanyConfig = {
  _id: '',
  companyName: 'ZEROQ',
  logoUrl: '/logo-zeroq.svg',
  logoAlt: 'ZEROQ Logo',
  primaryColor: '#1e40af',
  secondaryColor: '#64748b',
  tagline: 'skip the line',
  isActive: true,
  createdAt: '',
  updatedAt: '',
};

export function useCompanyConfig() {
  const [config, setConfig] = useState<CompanyConfig>(defaultConfig);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch('/api/company-config');
        
        if (!response.ok) {
          throw new Error('Error al cargar la configuración');
        }
        
        const data = await response.json();
        setConfig(data);
      } catch (err) {
        console.error('Error fetching company config:', err);
        setError(err instanceof Error ? err.message : 'Error desconocido');
        // Usar configuración por defecto en caso de error
        setConfig(defaultConfig);
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  return { config, loading, error };
}
