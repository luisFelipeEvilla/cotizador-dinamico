// Validaciones para mensajes y inputs del widget

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  sanitized?: string;
}

export interface ValidationRules {
  minLength?: number;
  maxLength?: number;
  allowEmpty?: boolean;
  stripHtml?: boolean;
  allowedChars?: RegExp;
}

/**
 * Validar y sanitizar input de texto
 */
export function validateTextInput(
  text: string,
  rules: ValidationRules = {}
): ValidationResult {
  const {
    minLength = 1,
    maxLength = 4000,
    allowEmpty = false,
    stripHtml = true,
    allowedChars
  } = rules;

  // Verificar si está vacío
  if (!text || text.trim().length === 0) {
    if (allowEmpty) {
      return { isValid: true, sanitized: '' };
    }
    return { isValid: false, error: 'El mensaje no puede estar vacío' };
  }

  let sanitized = text.trim();

  // Remover HTML si está habilitado
  if (stripHtml) {
    sanitized = sanitized.replace(/<[^>]*>/g, '');
  }

  // Verificar longitud mínima
  if (sanitized.length < minLength) {
    return {
      isValid: false,
      error: `El mensaje debe tener al menos ${minLength} caracteres`
    };
  }

  // Verificar longitud máxima
  if (sanitized.length > maxLength) {
    return {
      isValid: false,
      error: `El mensaje no puede exceder ${maxLength} caracteres`
    };
  }

  // Verificar caracteres permitidos
  if (allowedChars && !allowedChars.test(sanitized)) {
    return {
      isValid: false,
      error: 'El mensaje contiene caracteres no permitidos'
    };
  }

  return { isValid: true, sanitized };
}

/**
 * Validar configuración del widget
 */
export function validateWidgetConfig(config: any): ValidationResult {
  if (!config.widgetId || typeof config.widgetId !== 'string') {
    return { isValid: false, error: 'widgetId es requerido' };
  }

  if (!config.tenantId || typeof config.tenantId !== 'string') {
    return { isValid: false, error: 'tenantId es requerido' };
  }

  if (config.websocketUrl && !isValidUrl(config.websocketUrl)) {
    return { isValid: false, error: 'websocketUrl debe ser una URL válida' };
  }

  return { isValid: true };
}

/**
 * Validar URL
 */
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Sanitizar datos para prevenir XSS
 */
export function sanitizeForHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Validar archivo adjunto
 */
export function validateFile(file: File): ValidationResult {
  const MAX_SIZE = 2 * 1024 * 1024; // 2MB
  const ALLOWED_TYPES = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf', 'text/plain', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (!file) {
    return { isValid: false, error: 'No se seleccionó ningún archivo' };
  }

  if (file.size > MAX_SIZE) {
    return {
      isValid: false,
      error: 'El archivo no puede exceder 2MB'
    };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: 'Tipo de archivo no permitido'
    };
  }

  return { isValid: true };
}
