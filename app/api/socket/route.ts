import { NextApiRequest, NextApiResponseWithSocket } from '@/lib/socket';
import { initializeSocket } from '@/lib/socket';

export default function handler(req: NextApiRequest, res: NextApiResponseWithSocket) {
  if (res.socket.server.io) {
    console.log('Socket ya está ejecutándose');
  } else {
    console.log('Inicializando Socket.IO...');
    const io = initializeSocket(res.socket.server);
    res.socket.server.io = io;
  }
  res.end();
}
