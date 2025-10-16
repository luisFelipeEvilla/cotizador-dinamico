// Tipos de configuración del widget

export interface WidgetColors {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
}

export interface WidgetSize {
  width: string;
  height: string;
  minWidth: string;
  minHeight: string;
}

export interface WidgetConfig {
  // Identificación
  widgetId: string;
  tenantId: string;
  conversationId?: string | undefined;
  userId?: string | undefined;
  containerId?: string | undefined;

  // Apariencia
  theme: 'light' | 'dark' | 'custom';
  colors: WidgetColors;

  // Comportamiento
  mode: 'bubble' | 'embedded';
  position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  size: WidgetSize;
  startOpen?: boolean;

  // Mensajes
  title?: string;
  welcomeMessage: string;
  placeholderText: string;

  // Funcionalidades
  showNotifications: boolean;
  showConnectionStatus: boolean;
  enableSound: boolean;
  soundVolume: number;
  enableBrowserNotifications: boolean;
  maxUnreadCount: number;

  // WebSocket
  websocketUrl: string;
  reconnectAttempts: number;
  reconnectDelay: number;
}

export interface WidgetState {
  // Conexión
  isConnected: boolean;
  isConnecting: boolean;
  connectionError?: string | undefined;

  // Conversación
  isJoined: boolean;
  conversationId?: string | undefined;
  messages: Message[];

  // UI
  isMinimized: boolean;
  isTyping: boolean;
  unreadCount: number;

  // Configuración
  config: WidgetConfig;

  // Métricas
  sessionStartTime: Date;
  messageCount: number;
}

export interface Message {
  id: string;
  content: {
    type: 'text' | 'file' | 'audio' | 'template';
    text?: string;
    file?: {
      name: string;
      size: number;
      type: string;
      url: string;
    };
    template?: any; // WhatsAppTemplate en el futuro
  };
  from: {
    id: string;
    type: 'user' | 'agent';
    name?: string;
    avatar?: string;
  };
  to: {
    id: string;
    type: 'user' | 'agent';
  };
  timestamp: Date;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'error';
  metadata?: {
    widget: {
      widget_name: string;
    };
    session?: {
      session_id: string;
    };
  };
}

export interface WidgetEvent {
  type: string;
  data?: any;
  timestamp: Date;
}

export interface WidgetAPI {
  init: (config: Partial<WidgetConfig>) => void;
  destroy: () => void;
  show: () => void;
  hide: () => void;
  open: () => void;
  close: () => void;
  toggle: () => void;
  sendMessage: (message: string) => Promise<void>;
  getState: () => WidgetState;
  updateConfig: (config: Partial<WidgetConfig>) => void;
}
