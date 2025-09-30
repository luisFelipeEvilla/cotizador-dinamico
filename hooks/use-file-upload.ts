"use client";

import { useState, useCallback } from 'react';
import { validateFile, generatePreviewUrl, revokePreviewUrl, DEFAULT_IMAGE_OPTIONS } from '@/lib/file-utils';

export interface UploadState {
  uploading: boolean;
  progress: number;
  error: string | null;
  previewUrl: string | null;
}

export interface UploadResult {
  success: boolean;
  url?: string;
  key?: string;
  error?: string;
}

export interface UseFileUploadOptions {
  maxFiles?: number;
  maxSize?: number;
  allowedTypes?: string[];
  folder?: string;
  type?: 'image' | 'document';
  onSuccess?: (result: UploadResult) => void;
  onError?: (error: string) => void;
}

export function useFileUpload(options: UseFileUploadOptions = {}) {
  const {
    maxFiles = 1,
    maxSize = 5 * 1024 * 1024, // 5MB
    allowedTypes = DEFAULT_IMAGE_OPTIONS.allowedTypes || [],
    folder = 'uploads',
    type = 'image',
    onSuccess,
    onError,
  } = options;

  const [uploadState, setUploadState] = useState<UploadState>({
    uploading: false,
    progress: 0,
    error: null,
    previewUrl: null,
  });

  const [files, setFiles] = useState<File[]>([]);

  // Validar archivos
  const validateFiles = useCallback((fileList: FileList | File[]): { valid: boolean; errors: string[] } => {
    const fileArray = Array.from(fileList);
    const errors: string[] = [];

    // Verificar número máximo de archivos
    if (fileArray.length > maxFiles) {
      errors.push(`Máximo ${maxFiles} archivo(s) permitido(s)`);
    }

    // Validar cada archivo
    fileArray.forEach((file, index) => {
      const validation = validateFile(file, {
        maxSize,
        allowedTypes,
        allowedExtensions: type === 'image' ? ['.jpg', '.jpeg', '.png', '.webp', '.gif'] : ['.pdf', '.doc', '.docx'],
      });

      if (!validation.valid) {
        errors.push(`Archivo ${index + 1}: ${validation.error}`);
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  }, [maxFiles, maxSize, allowedTypes, type]);

  // Subir archivo individual
  const uploadFile = useCallback(async (file: File): Promise<UploadResult> => {
    setUploadState(prev => ({ ...prev, uploading: true, error: null, progress: 0 }));

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      formData.append('type', type);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al subir archivo');
      }

      setUploadState(prev => ({ ...prev, uploading: false, progress: 100 }));
      onSuccess?.(result);
      return result;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      setUploadState(prev => ({ ...prev, uploading: false, error: errorMessage }));
      onError?.(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [folder, type, onSuccess, onError]);

  // Subir múltiples archivos
  const uploadFiles = useCallback(async (fileList: FileList | File[]): Promise<UploadResult[]> => {
    const fileArray = Array.from(fileList);
    
    // Validar archivos
    const validation = validateFiles(fileArray);
    if (!validation.valid) {
      const errorMessage = validation.errors.join(', ');
      setUploadState(prev => ({ ...prev, error: errorMessage }));
      onError?.(errorMessage);
      return [{ success: false, error: errorMessage }];
    }

    setFiles(fileArray);
    setUploadState(prev => ({ ...prev, uploading: true, error: null, progress: 0 }));

    const results: UploadResult[] = [];
    
    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const progress = Math.round(((i + 1) / fileArray.length) * 100);
      
      setUploadState(prev => ({ ...prev, progress }));
      
      const result = await uploadFile(file);
      results.push(result);
    }

    setUploadState(prev => ({ ...prev, uploading: false }));
    return results;
  }, [validateFiles, uploadFile, onError]);

  // Subir imagen de producto
  const uploadProductImage = useCallback(async (file: File, productId: string): Promise<UploadResult> => {
    setUploadState(prev => ({ ...prev, uploading: true, error: null, progress: 0 }));

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`/api/upload/product/${productId}`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al subir imagen');
      }

      setUploadState(prev => ({ ...prev, uploading: false, progress: 100 }));
      onSuccess?.(result);
      return result;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      setUploadState(prev => ({ ...prev, uploading: false, error: errorMessage }));
      onError?.(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [onSuccess, onError]);

  // Subir avatar de usuario
  const uploadUserAvatar = useCallback(async (file: File, userId: string): Promise<UploadResult> => {
    setUploadState(prev => ({ ...prev, uploading: true, error: null, progress: 0 }));

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`/api/upload/user/${userId}`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al subir avatar');
      }

      setUploadState(prev => ({ ...prev, uploading: false, progress: 100 }));
      onSuccess?.(result);
      return result;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      setUploadState(prev => ({ ...prev, uploading: false, error: errorMessage }));
      onError?.(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [onSuccess, onError]);

  // Generar vista previa
  const generatePreview = useCallback((file: File) => {
    const previewUrl = generatePreviewUrl(file);
    setUploadState(prev => ({ ...prev, previewUrl }));
    return previewUrl;
  }, []);

  // Limpiar vista previa
  const clearPreview = useCallback(() => {
    if (uploadState.previewUrl) {
      revokePreviewUrl(uploadState.previewUrl);
      setUploadState(prev => ({ ...prev, previewUrl: null }));
    }
  }, [uploadState.previewUrl]);

  // Limpiar estado
  const reset = useCallback(() => {
    clearPreview();
    setUploadState({
      uploading: false,
      progress: 0,
      error: null,
      previewUrl: null,
    });
    setFiles([]);
  }, [clearPreview]);

  return {
    uploadState,
    files,
    uploadFile,
    uploadFiles,
    uploadProductImage,
    uploadUserAvatar,
    generatePreview,
    clearPreview,
    reset,
    validateFiles,
  };
}
