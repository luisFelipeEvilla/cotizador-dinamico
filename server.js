const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = process.env.PORT || 3000;

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handler);
  
  // Inicializar Socket.IO
  const io = new Server(httpServer, {
    cors: {
      origin: dev ? "http://localhost:3000" : process.env.NEXTAUTH_URL,
      methods: ["GET", "POST"]
    },
    path: '/api/socket',
    pingTimeout: 60000,
    pingInterval: 25000,
    upgradeTimeout: 10000,
    allowEIO3: true
  });

  io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    // Unirse a una sala específica del carrito
    socket.on('join-cart', (cartId) => {
      if (cartId) {
        socket.join(`cart-${cartId}`);
        console.log(`Cliente ${socket.id} se unió al carrito ${cartId}`);
      }
    });

    // Salir de una sala específica del carrito
    socket.on('leave-cart', (cartId) => {
      if (cartId) {
        socket.leave(`cart-${cartId}`);
        console.log(`Cliente ${socket.id} salió del carrito ${cartId}`);
      }
    });

    socket.on('disconnect', (reason) => {
      console.log(`Cliente ${socket.id} desconectado:`, reason);
    });

    socket.on('error', (error) => {
      console.error(`Error en socket ${socket.id}:`, error);
    });
  });

  // Hacer el servidor Socket.IO disponible globalmente
  global.io = io;

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Servidor listo en http://${hostname}:${port}`);
    });
});
