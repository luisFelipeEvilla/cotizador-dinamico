import axios from 'axios';
import { COTIZADOR_API_URL } from '@/config';

// Create axios instance for cotizador API
export const cotizadorClient = axios.create({
  baseURL: COTIZADOR_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
cotizadorClient.interceptors.request.use(
  (config) => {
    console.log(`[Cotizador API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[Cotizador API] Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
cotizadorClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('[Cotizador API] Response error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default cotizadorClient;
