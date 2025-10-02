import { Server as SocketIOServer } from 'socket.io';
import { NextApiRequest, NextApiResponse } from 'next';
import { Server as NetServer } from 'http';

export interface NextApiResponseWithSocket extends NextApiResponse {
  socket: {
    server: NetServer & {
      io?: SocketIOServer;
    };
  };
}

export interface CartUpdateEvent {
  cartId: string;
  userId?: string;
  items: any[];
  totalItems: number;
  totalPrice: number;
  updatedAt: Date;
}

// Instancia global del servidor Socket.IO
let io: SocketIOServer | null = null;

export function initializeSocket(server: NetServer) {
  if (!io) {
    io = new SocketIOServer(server, {
      cors: {
        origin: process.env.NODE_ENV === 'production' 
          ? process.env.NEXTAUTH_URL 
          : "http://localhost:3000",
        methods: ["GET", "POST"]
      },
      path: '/api/socket'
    });

    io.on('connection', (socket) => {
      console.log('Cliente conectado:', socket.id);

      // Unirse a una sala específica del carrito
      socket.on('join-cart', (cartId: string) => {
        socket.join(`cart-${cartId}`);
        console.log(`Cliente ${socket.id} se unió al carrito ${cartId}`);
      });

      // Salir de una sala específica del carrito
      socket.on('leave-cart', (cartId: string) => {
        socket.leave(`cart-${cartId}`);
        console.log(`Cliente ${socket.id} salió del carrito ${cartId}`);
      });

      socket.on('disconnect', () => {
        console.log('Cliente desconectado:', socket.id);
      });
    });
  }
  return io;
}

export function getSocketIO(): SocketIOServer | null {
  return io;
}

// Función para emitir actualizaciones del carrito
export function emitCartUpdate(cartId: string, cartData: CartUpdateEvent) {
  if (io) {
    io.to(`cart-${cartId}`).emit('cart-updated', cartData);
    console.log(`Actualización de carrito ${cartId} emitida`);
  }
}
