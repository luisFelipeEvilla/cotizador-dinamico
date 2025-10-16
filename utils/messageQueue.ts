// Queue para mensajes pendientes durante desconexión

import { EventEmitter } from './eventEmitter';
import { Message } from '../types/config';
import { generateMessageId } from './uuid';

export interface QueuedMessage {
  id: string;
  message: Message;
  timestamp: Date;
  retryCount: number;
  maxRetries: number;
}

export class MessageQueue extends EventEmitter {
  private queue: QueuedMessage[] = [];
  private processing: boolean = false;
  private maxQueueSize: number = 100;
  private maxRetries: number = 3;
  private retryDelay: number = 1000; // 1 segundo

  constructor(options: {
    maxQueueSize?: number;
    maxRetries?: number;
    retryDelay?: number;
  } = {}) {
    super();
    this.maxQueueSize = options.maxQueueSize || 100;
    this.maxRetries = options.maxRetries || 3;
    this.retryDelay = options.retryDelay || 1000;
  }

  /**
   * Agregar mensaje a la cola
   */
  enqueue(message: Message): boolean {
    if (this.queue.length >= this.maxQueueSize) {
      console.warn('Cola de mensajes llena, eliminando mensaje más antiguo');
      this.queue.shift();
    }

    const queuedMessage: QueuedMessage = {
      id: generateMessageId(),
      message: { ...message, status: 'sending' },
      timestamp: new Date(),
      retryCount: 0,
      maxRetries: this.maxRetries
    };

    this.queue.push(queuedMessage);
    this.emit('message_queued', queuedMessage);

    console.log(`Mensaje agregado a la cola: ${queuedMessage.id}`);
    return true;
  }

  /**
   * Procesar cola cuando hay conexión
   */
  async processQueue(sendFunction: (message: Message) => Promise<boolean>): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;
    console.log(`Procesando cola con ${this.queue.length} mensajes`);

    while (this.queue.length > 0) {
      const queuedMessage = this.queue[0];

      if (!queuedMessage) {
        this.queue.shift(); // Remover elemento undefined
        continue;
      }

      try {
        // Intentar enviar mensaje
        const success = await sendFunction(queuedMessage.message);

        if (success) {
          // Mensaje enviado exitosamente
          this.queue.shift();
          queuedMessage.message.status = 'sent';
          this.emit('message_sent', queuedMessage.message);
          console.log(`Mensaje enviado desde cola: ${queuedMessage.id}`);
        } else {
          // Error en el envío
          await this.handleFailedMessage(queuedMessage);
        }
      } catch (error) {
        console.error('Error procesando mensaje de la cola:', error);
        await this.handleFailedMessage(queuedMessage);
      }

      // Pequeña pausa entre mensajes
      await this.delay(200);
    }

    this.processing = false;
    console.log('Procesamiento de cola completado');
  }

  /**
   * Manejar mensaje fallido
   */
  private async handleFailedMessage(queuedMessage: QueuedMessage): Promise<void> {
    queuedMessage.retryCount++;

    if (queuedMessage.retryCount >= queuedMessage.maxRetries) {
      // Máximo de reintentos alcanzado
      this.queue.shift();
      queuedMessage.message.status = 'error';
      this.emit('message_failed', queuedMessage.message);
      console.error(`Mensaje falló definitivamente: ${queuedMessage.id}`);
    } else {
      // Programar reintento
      console.log(`Reintentando mensaje: ${queuedMessage.id} (${queuedMessage.retryCount}/${queuedMessage.maxRetries})`);
      await this.delay(this.retryDelay * queuedMessage.retryCount); // Backoff exponencial
    }
  }

  /**
   * Obtener estado de la cola
   */
  getQueueStatus(): {
    size: number;
    processing: boolean;
    messages: QueuedMessage[];
    } {
    return {
      size: this.queue.length,
      processing: this.processing,
      messages: [...this.queue]
    };
  }

  /**
   * Limpiar cola
   */
  override clear(): void {
    const clearedCount = this.queue.length;
    this.queue = [];
    this.processing = false;
    console.log(`Cola limpiada: ${clearedCount} mensajes eliminados`);
    this.emit('queue_cleared', clearedCount);
  }

  /**
   * Marcar mensaje como enviado
   */
  markAsSent(messageId: string): boolean {
    const index = this.queue.findIndex(q => q.message.id === messageId);
    if (index !== -1) {
      const queuedMessage = this.queue.splice(index, 1)[0];
      if (queuedMessage) {
        queuedMessage.message.status = 'sent';
        this.emit('message_sent', queuedMessage.message);
        return true;
      }
    }
    return false;
  }

  /**
   * Marcar mensaje como fallido
   */
  markAsFailed(messageId: string): boolean {
    const index = this.queue.findIndex(q => q.message.id === messageId);
    if (index !== -1) {
      const queuedMessage = this.queue.splice(index, 1)[0];
      if (queuedMessage) {
        queuedMessage.message.status = 'error';
        this.emit('message_failed', queuedMessage.message);
        return true;
      }
    }
    return false;
  }

  /**
   * Obtener tamaño de la cola
   */
  getQueueSize(): number {
    return this.queue.length;
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
