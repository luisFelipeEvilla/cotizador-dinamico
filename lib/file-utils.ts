import { UploadResult } from './s3';

// Tipos para validación de archivos
export interface FileValidationOptions {
  maxSize?: number; // en bytes
  allowedTypes?: string[];
  allowedExtensions?: string[];
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

// Configuración por defecto para imágenes
export const DEFAULT_IMAGE_OPTIONS: FileValidationOptions = {
  maxSize: 5 * 1024 * 1024, // 5MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
};

// Configuración para documentos
export const DEFAULT_DOCUMENT_OPTIONS: FileValidationOptions = {
  maxSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  allowedExtensions: ['.pdf', '.txt', '.doc', '.docx'],
};

/**
 * Validar archivo según las opciones proporcionadas
 */
export function validateFile(
  file: File | Buffer,
  options: FileValidationOptions = DEFAULT_IMAGE_OPTIONS
): FileValidationResult {
  const { maxSize = 5 * 1024 * 1024, allowedTypes = [], allowedExtensions = [] } = options;

  // Validar tamaño
  if (file instanceof File && file.size > maxSize) {
    return {
      valid: false,
      error: `El archivo es demasiado grande. Máximo permitido: ${formatFileSize(maxSize)}`,
    };
  }

  // Validar tipo MIME (solo para archivos File)
  if (file instanceof File && allowedTypes.length > 0) {
    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `Tipo de archivo no permitido. Tipos permitidos: ${allowedTypes.join(', ')}`,
      };
    }
  }

  // Validar extensión (solo para archivos File)
  if (file instanceof File && allowedExtensions.length > 0) {
    const extension = getFileExtension(file.name);
    if (!allowedExtensions.includes(extension)) {
      return {
        valid: false,
        error: `Extensión no permitida. Extensiones permitidas: ${allowedExtensions.join(', ')}`,
      };
    }
  }

  return { valid: true };
}

/**
 * Obtener extensión de archivo
 */
export function getFileExtension(filename: string): string {
  return filename.toLowerCase().substring(filename.lastIndexOf('.'));
}

/**
 * Generar nombre de archivo único
 */
export function generateUniqueFilename(originalName: string, prefix?: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const extension = getFileExtension(originalName);
  const baseName = originalName.replace(extension, '').replace(/[^a-zA-Z0-9]/g, '-');
  
  const uniqueName = `${baseName}-${timestamp}-${random}${extension}`;
  return prefix ? `${prefix}-${uniqueName}` : uniqueName;
}

/**
 * Formatear tamaño de archivo
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Convertir File a Buffer
 */
export async function fileToBuffer(file: File): Promise<Buffer> {
  const arrayBuffer = await file.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/**
 * Redimensionar imagen (básico)
 */
export function resizeImage(
  buffer: Buffer,
  maxWidth: number = 800,
  maxHeight: number = 600,
  quality: number = 0.8
): Promise<Buffer> {
  // Esta es una implementación básica
  // En producción, usarías una librería como 'sharp' para redimensionar imágenes
  return Promise.resolve(buffer);
}

/**
 * Procesar resultado de subida
 */
export function processUploadResult(result: UploadResult, originalFilename: string): {
  success: boolean;
  url?: string;
  key?: string;
  error?: string;
} {
  if (result.success) {
    return {
      success: true,
      url: result.url,
      key: result.key,
    };
  }

  return {
    success: false,
    error: result.error || 'Error desconocido al subir archivo',
  };
}

/**
 * Validar múltiples archivos
 */
export function validateMultipleFiles(
  files: File[],
  options: FileValidationOptions = DEFAULT_IMAGE_OPTIONS
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  files.forEach((file, index) => {
    const validation = validateFile(file, options);
    if (!validation.valid) {
      errors.push(`Archivo ${index + 1} (${file.name}): ${validation.error}`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Generar URLs de vista previa para archivos
 */
export function generatePreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

/**
 * Limpiar URLs de vista previa
 */
export function revokePreviewUrl(url: string): void {
  URL.revokeObjectURL(url);
}

/**
 * Obtener tipo de archivo por extensión
 */
export function getMimeTypeFromExtension(extension: string): string {
  const mimeTypes: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.txt': 'text/plain',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  };

  return mimeTypes[extension.toLowerCase()] || 'application/octet-stream';
}

/**
 * Verificar si es una imagen
 */
export function isImageFile(filename: string): boolean {
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const extension = getFileExtension(filename);
  return imageExtensions.includes(extension);
}

/**
 * Generar thumbnail key para S3
 */
export function generateThumbnailKey(originalKey: string): string {
  const lastDotIndex = originalKey.lastIndexOf('.');
  const baseKey = originalKey.substring(0, lastDotIndex);
  const extension = originalKey.substring(lastDotIndex);
  return `${baseKey}-thumb${extension}`;
}
