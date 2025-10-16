// Utilidad para generación de UUIDs únicos

/**
 * Genera un UUID v4 único
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Genera un ID corto único
 */
export function generateShortId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

/**
 * Genera un ID único para mensajes
 */
export function generateMessageId(): string {
  return `msg_${Date.now()}_${generateShortId()}`;
}

/**
 * Genera un ID único para sesiones
 */
export function generateSessionId(): string {
  return `session_${Date.now()}_${generateShortId()}`;
}

/**
 * Genera un ID único para conversaciones
 */
export function generateConversationId(): string {
  return `conv_${Date.now()}_${generateShortId()}`;
}

/**
 * Valida si un string es un UUID válido
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}
