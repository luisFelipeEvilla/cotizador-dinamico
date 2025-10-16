
// Cliente WebSocket para comunicación en tiempo real
import { EventEmitter } from '@/utils/eventEmitter';
import { WidgetConfig, Message } from '@/types/config';
import { generateUUID, generateMessageId } from '@/utils/uuid';

export interface WebSocketMessage {
  action: 'join' | 'message' | 'heartbeat';
  conversation_id?: string;
  widget_id?: string;
  tenant_id?: string;
  content?: {
    type: 'text' | 'file' | 'audio' | 'template';
    text?: string;
    file?: any;
    audio?: any;
    template?: any;
  };
  from?: {
    id: string;
    type: 'user' | 'agent';
  };
  to?: {
    id: string;
    type: 'user' | 'agent';
  };
  metadata?: {
    widget?: {
      widget_name: string;
    };
    session?: {
      session_id: string;
    };
  };
  text?: string; // Compatibilidad con formato simple
}

export interface ConnectionStatus {
  isConnected: boolean;
  isConnecting: boolean;
  isJoined: boolean;
  error?: string | undefined;
  lastConnected?: Date | undefined;
  reconnectAttempts: number;
}

export class WebSocketClient extends EventEmitter {
  private static instance: WebSocketClient | null = null;
  private ws: WebSocket | null = null;
  private config: WidgetConfig;
  private status: ConnectionStatus;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private readonly maxReconnectAttempts = 5;
  private readonly heartbeatInterval = 300000; // 5 minutos (menos frecuente)

  private constructor(config: WidgetConfig) {
    super();
    this.config = config;
    this.status = {
      isConnected: false,
      isConnecting: false,
      isJoined: false,
      reconnectAttempts: 0
    };
  }

  /**
   * Obtener instancia singleton del WebSocketClient
   */
  static getInstance(config: WidgetConfig): WebSocketClient {
    if (!WebSocketClient.instance) {
      WebSocketClient.instance = new WebSocketClient(config);
    }
    return WebSocketClient.instance;
  }

  /**
   * Destruir instancia singleton (útil para testing o reset completo)
   */
  static destroyInstance(): void {
    if (WebSocketClient.instance) {
      WebSocketClient.instance.disconnect();
      WebSocketClient.instance.clear();
      WebSocketClient.instance = null;
    }
  }

  /**
   * Conectar al WebSocket
   */
  connect(): void {
    if (this.status.isConnecting || this.status.isConnected) {
      console.warn('Ya existe una conexión activa o en progreso');
      return;
    }

    this.status.isConnecting = true;
    this.status.error = undefined;
    this.emit('connection_update', this.status);

    try {
      // Construir URL con parámetros según example.html
      const wsUrl = this.buildWebSocketUrl();
      console.log('Conectando a WebSocket:', wsUrl);

      this.ws = new WebSocket(wsUrl);
      this.setupWebSocketListeners();
    } catch (error) {
      this.handleConnectionError(error as Error);
    }
  }

  /**
   * Desconectar del WebSocket
   */
  disconnect(): void {
    this.clearTimers();

    if (this.ws) {
      this.ws.close(1000, 'Desconexión manual');
      this.ws = null;
    }

    this.status = {
      isConnected: false,
      isConnecting: false,
      isJoined: false,
      reconnectAttempts: 0
    };

    this.emit('connection_update', this.status);
    this.emit('disconnected');
  }

  /**
   * Unirse a la conversación
   */
  joinConversation(): void {
    if (!this.status.isConnected) {
      console.warn('No hay conexión WebSocket activa');
      return;
    }

    const joinMessage: WebSocketMessage = {
      action: 'join',
      conversation_id: this.config.conversationId || generateUUID(),
      widget_id: this.config.widgetId,
      tenant_id: this.config.tenantId
    };

    this.sendMessage(joinMessage);
    console.log('Enviando join a conversación:', joinMessage);
  }

  /**
   * Enviar mensaje de texto con manejo de errores
   */
  async sendTextMessage(text: string): Promise<boolean> {
    console.log('🔥 DEBUG: sendTextMessage llamado con:', text);
    console.log('🔥 DEBUG: status.isJoined:', this.status.isJoined);
    console.log('🔥 DEBUG: ws.readyState:', this.ws?.readyState);
    
    if (!this.status.isJoined) {
      console.warn('Debes unirte a la conversación primero');
      this.emit('error', 'No estás unido a la conversación');
      return false;
    }

    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket no está conectado, mensaje enviado a cola');
      this.emit('error', 'Sin conexión - mensaje en cola para reintento');
      return false;
    }

    // Usar formato estructurado como en example.html
    const message: WebSocketMessage = {
      action: 'message',
      content: {
        type: 'text',
        text
      },
      from: {
        id: this.config.userId || 'user123',
        type: 'user'
      },
      to: {
        id: 'agent',
        type: 'agent'
      },
      metadata: {
        widget: {
          widget_name: this.config.welcomeMessage || 'Widget ZeroQ'
        },
        session: {
          session_id: this.config.conversationId || generateUUID()
        }
      }
    };

    try {
      this.sendMessage(message);

      // Emitir evento para la UI
      this.emit('message_sent', {
        id: generateMessageId(),
        content: { type: 'text', text },
        from: { id: 'user', type: 'user' },
        to: { id: 'agent', type: 'agent' },
        timestamp: new Date(),
        status: 'sending'
      });

      return true;
    } catch (error) {
      console.error('Error enviando mensaje:', error);
      this.emit('error', 'Error enviando mensaje');
      return false;
    }
  }

  /**
   * Obtener estado de conexión
   */
  getStatus(): ConnectionStatus {
    return { ...this.status };
  }

  /**
   * Actualizar configuración
   */
  updateConfig(config: Partial<WidgetConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Construir URL del WebSocket con parámetros
   */
  private buildWebSocketUrl(): string {
    const baseUrl = this.config.websocketUrl || 'wss://axgbm3xwxg.execute-api.us-east-2.amazonaws.com/api';
    const widgetId = encodeURIComponent(this.config.widgetId);
    const conversationId = encodeURIComponent(this.config.conversationId || generateUUID());
    const tenantId = encodeURIComponent(this.config.tenantId);

    return `${baseUrl}?widget_id=${widgetId}&conversation_id=${conversationId}&tenant_id=${tenantId}`;
  }

  /**
   * Configurar listeners del WebSocket
   */
  private setupWebSocketListeners(): void {
    if (!this.ws) return;

    this.ws.onopen = (event) => {
      console.log('WebSocket conectado');
      this.status.isConnected = true;
      this.status.isConnecting = false;
      this.status.reconnectAttempts = 0;
      this.status.lastConnected = new Date();

      this.emit('connection_update', this.status);
      this.emit('connected');

              // Auto-join a la conversación
        setTimeout(() => {
          this.joinConversation();
        }, 100);

      // Iniciar heartbeat (opcional)
      // this.startHeartbeat(); // Deshabilitado para reducir ruido
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('Mensaje recibido:', data);

        this.handleServerMessage(data);
      } catch (error) {
        console.error('Error parseando mensaje:', error);
        this.emit('error', 'Error parseando mensaje del servidor');
      }
    };

    this.ws.onclose = (event) => {
      console.log(`WebSocket cerrado: ${event.code} - ${event.reason}`);
      this.status.isConnected = false;
      this.status.isConnecting = false;
      this.status.isJoined = false;

      this.clearTimers();
      this.emit('connection_update', this.status);
      this.emit('disconnected');

      // Reconexión automática si no fue manual
      if (event.code !== 1000 && this.status.reconnectAttempts < this.maxReconnectAttempts) {
        this.scheduleReconnect();
      }
    };

    this.ws.onerror = (error) => {
      console.error('Error de WebSocket:', error);
      this.handleConnectionError(new Error('Error de conexión WebSocket'));
    };
  }

  /**
   * Manejar mensajes del servidor
   */
  private handleServerMessage(data: any): void {
    console.log('Mensaje recibido:', data);

    // Si es un string simple, tratarlo como mensaje de texto
    if (typeof data === 'string') {
      const textMessage: Message = {
        id: generateMessageId(),
        content: {
          type: 'text',
          text: data
        },
        from: {
          id: 'agent',
          type: 'agent'
        },
        to: {
          id: 'user',
          type: 'user'
        },
        timestamp: new Date(),
        status: 'delivered'
      };

      this.emit('message_received', textMessage);
      return;
    }

    // Si tiene contenido de texto directo (sin type)
    if (data.content && typeof data.content === 'string') {
      const directMessage: Message = {
        id: data.message_id || generateMessageId(),
        content: {
          type: 'text',
          text: data.content
        },
        from: {
          id: data.from?.id || 'agent',
          type: 'agent',
          name: data.from?.name
        },
        to: {
          id: 'user',
          type: 'user'
        },
        timestamp: new Date(data.timestamp || Date.now()),
        status: 'delivered'
      };
      this.emit('message_received', directMessage);
      return;
    }

    // Manejo estructurado por tipo
    switch (data.type) {
      case 'joined_conversation':
        this.status.isJoined = true;
        this.emit('connection_update', this.status);
        console.log('🔥 DEBUG: Emitiendo evento conversation_joined');
        this.emit('conversation_joined');
        console.log('✅ Unido a conversación exitosamente');
        break;

      case 'message_received':
        console.log('✅ Mensaje confirmado:', data.message_id);
        this.emit('message_delivered', data.message_id);
        break;

      case 'message':
        // Mensaje de agente/bot estructurado
        const incomingMessage: Message = {
          id: data.message_id || generateMessageId(),
          content: {
            type: 'text',
            text: data.content?.text || data.text || ''
          },
          from: {
            id: data.from?.id || 'agent',
            type: 'agent',
            name: data.from?.name
          },
          to: {
            id: 'user',
            type: 'user'
          },
          timestamp: new Date(data.timestamp || Date.now()),
          status: 'delivered'
        };

        console.log('📨 Mensaje estructurado procesado:', incomingMessage);
        this.emit('message_received', incomingMessage);
        break;

      case 'typing':
        this.emit('agent_typing', data.is_typing);
        break;

      case 'error':
        this.emit('error', data.message || 'Error del servidor');
        break;

      default:
        console.log('⚠️ Mensaje no manejado:', data);
        // Si contiene texto pero no sabemos el formato, intentar extraerlo
        const textContent = data.text || data.message || data.content?.text || JSON.stringify(data);
        if (textContent && typeof textContent === 'string') {
          const fallbackMessage: Message = {
            id: generateMessageId(),
            content: {
              type: 'text',
              text: textContent
            },
            from: {
              id: 'agent',
              type: 'agent'
            },
            to: {
              id: 'user',
              type: 'user'
            },
            timestamp: new Date(),
            status: 'delivered'
          };

          console.log('📨 Mensaje fallback procesado:', fallbackMessage);
          this.emit('message_received', fallbackMessage);
        } else {
          this.emit('raw_message', data);
        }
    }
  }

  /**
   * Enviar mensaje al WebSocket
   */
  private sendMessage(message: WebSocketMessage): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('WebSocket no está conectado');
      return;
    }

    try {
      const messageString = JSON.stringify(message);
      this.ws.send(messageString);
      console.log('Mensaje enviado:', message);
    } catch (error) {
      console.error('Error enviando mensaje:', error);
      this.emit('error', 'Error enviando mensaje');
    }
  }

  /**
   * Programar reconexión
   */
  private scheduleReconnect(): void {
    this.status.reconnectAttempts++;
    const delay = Math.pow(2, this.status.reconnectAttempts) * 1000; // Backoff exponencial

    console.log(`Reintentando conexión en ${delay/1000}s (intento ${this.status.reconnectAttempts}/${this.maxReconnectAttempts})`);

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  /**
   * Manejar errores de conexión
   */
  private handleConnectionError(error: Error): void {
    console.error('Error de conexión:', error);
    this.status.isConnecting = false;
    this.status.error = error.message;

    this.emit('connection_update', this.status);
    this.emit('connection_error', error);
  }

  /**
   * Iniciar heartbeat
   */
  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.status.isConnected) {
        this.sendMessage({ action: 'heartbeat' });
      }
    }, this.heartbeatInterval);
  }

  /**
   * Limpiar timers
   */
  private clearTimers(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }
}
