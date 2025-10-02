import { Server as SocketIOServer } from 'socket.io';
import { Server as NetServer } from 'http';

let io: SocketIOServer | null = null;

export function initializeSocketServer(server: NetServer) {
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

export function getSocketServer(): SocketIOServer | null {
  return io;
}

// Función para emitir actualizaciones del carrito
export function emitCartUpdate(cartId: string, cartData: any) {
  if (io) {
    io.to(`cart-${cartId}`).emit('cart-updated', cartData);
    console.log(`Actualización de carrito ${cartId} emitida`);
  }
}
