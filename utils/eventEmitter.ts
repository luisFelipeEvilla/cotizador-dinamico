// EventEmitter - Sistema de eventos para comunicación interna del widget

export interface EventListener {
  (data?: any): void;
}

export interface EventMap {
  [key: string]: EventListener[];
}

export class EventEmitter {
  private events: EventMap = {};

  /**
   * Suscribirse a un evento
   */
  on(eventName: string, listener: EventListener): void {
    if (!this.events[eventName]) {
      this.events[eventName] = [];
    }
    this.events[eventName].push(listener);
  }

  /**
   * Desuscribirse de un evento
   */
  off(eventName: string, listener: EventListener): void {
    if (!this.events[eventName]) return;

    const index = this.events[eventName].indexOf(listener);
    if (index > -1) {
      this.events[eventName].splice(index, 1);
    }
  }

  /**
   * Emitir un evento
   */
  emit(eventName: string, data?: any): void {
    if (!this.events[eventName]) return;

    this.events[eventName].forEach(listener => {
      try {
        listener(data);
      } catch (error) {
        console.error(`Error en listener de evento ${eventName}:`, error);
      }
    });
  }

  /**
   * Suscribirse a un evento una sola vez
   */
  once(eventName: string, listener: EventListener): void {
    const onceListener = (data?: any) => {
      listener(data);
      this.off(eventName, onceListener);
    };
    this.on(eventName, onceListener);
  }

  /**
   * Limpiar todos los eventos
   */
  clear(): void {
    this.events = {};
  }

  /**
   * Obtener número de listeners para un evento
   */
  listenerCount(eventName: string): number {
    return this.events[eventName] ? this.events[eventName].length : 0;
  }

  /**
   * Obtener nombres de eventos registrados
   */
  eventNames(): string[] {
    return Object.keys(this.events);
  }
}

// Constantes de eventos del widget
export const WIDGET_EVENTS = {
  // Eventos de conexión
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  CONNECTING: 'connecting',
  CONNECTION_ERROR: 'connection_error',
  CONNECTION_UPDATE: 'connection_update',

  // Eventos de mensajes
  MESSAGE_SENT: 'message_sent',
  MESSAGE_RECEIVED: 'message_received',
  MESSAGE_SEND: 'message_send',
  MESSAGE_RECEIVE: 'message_receive',
  MESSAGE_ERROR: 'message_error',

  // Eventos de UI
  WIDGET_SHOW: 'widget_show',
  WIDGET_HIDE: 'widget_hide',
  WIDGET_OPEN: 'widget_open',
  WIDGET_CLOSE: 'widget_close',
  WIDGET_TOGGLE: 'widget_toggle',
  WIDGET_MINIMIZE: 'widget_minimize',
  WIDGET_MAXIMIZE: 'widget_maximize',
  WIDGET_INIT: 'widget_init',
  WIDGET_DESTROY: 'widget_destroy',

  // Eventos de estado
  STATE_UPDATE: 'state_update',
  STATE_CHANGED: 'state_changed',

  // Eventos de configuración
  CONFIG_UPDATE: 'config_update',
  CONFIG_UPDATED: 'config_updated',

  // Eventos de sesión
  SESSION_START: 'session_start',
  SESSION_END: 'session_end',

  // Eventos de error y warning
  ERROR: 'error',
  WARNING: 'warning',

  // Eventos de notificaciones
  NOTIFICATION_SHOWN: 'notification_shown',
  NOTIFICATION_CLICKED: 'notification_clicked',
  NOTIFICATION_PERMISSION_GRANTED: 'notification_permission_granted',
  UNREAD_COUNT_CHANGED: 'unread_count_changed',
  WIDGET_MINIMIZED: 'widget_minimized',
  WIDGET_MAXIMIZED: 'widget_maximized'
} as const;
