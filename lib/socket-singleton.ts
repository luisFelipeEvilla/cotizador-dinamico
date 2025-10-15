import { io, Socket } from 'socket.io-client';
import { COTIZADOR_WS_URL } from '@/config';

class SocketSingleton {
  private static instance: SocketSingleton;
  private socket: Socket | null = null;
  private isConnected = false;

  private constructor() {}

  public static getInstance(): SocketSingleton {
    if (!SocketSingleton.instance) {
      SocketSingleton.instance = new SocketSingleton();
    }
    return SocketSingleton.instance;
  }

  public connect(): Socket {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    if (typeof window === 'undefined') {
      throw new Error('Socket can only be initialized on the client side');
    }

    this.socket = io(`${COTIZADOR_WS_URL}/carts`, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 20000,
      forceNew: false
    });

    this.socket.on('connect', () => {
      console.log('Conectado al servidor WebSocket de carritos');
      this.isConnected = true;
    });

    this.socket.on('disconnect', () => {
      console.log('Desconectado del servidor WebSocket de carritos');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Error de conexión WebSocket:', error);
      this.isConnected = false;
    });

    return this.socket;
  }

  public getSocket(): Socket | null {
    return this.socket;
  }

  public getConnectionStatus(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  public joinCart(cartId: string): void {
    if (this.socket) {
      this.socket.emit('join_cart', { cartId });
    }
  }

  public leaveCart(cartId: string): void {
    if (this.socket) {
      this.socket.emit('leave_cart', { cartId });
    }
  }

  public onCartUpdate(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('cart_updated', callback);
    }
  }

  public offCartUpdate(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.off('cart_updated', callback);
    }
  }
}

export default SocketSingleton;
