'use client';

import { useEffect, useState, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import SocketSingleton from '@/lib/socket-singleton';

interface CartUpdateEvent {
  cartId: string;
  userId?: string;
  items: any[];
  totalItems: number;
  totalPrice: number;
  updatedAt: string;
}

interface UseSocketReturn {
  socket: Socket | null;
  isConnected: boolean;
  joinCart: (cartId: string) => void;
  leaveCart: (cartId: string) => void;
  onCartUpdate: (callback: (data: CartUpdateEvent) => void) => void;
  offCartUpdate: (callback: (data: CartUpdateEvent) => void) => void;
}

export function useSocket(): UseSocketReturn {
  const [isConnected, setIsConnected] = useState(false);
  const socketSingleton = SocketSingleton.getInstance();

  useEffect(() => {
    // Solo inicializar en el cliente
    if (typeof window === 'undefined') return;

    const socket = socketSingleton.connect();
    
    // Actualizar estado de conexión
    const updateConnectionStatus = () => {
      setIsConnected(socketSingleton.getConnectionStatus());
    };

    // Escuchar cambios de conexión
    socket.on('connect', updateConnectionStatus);
    socket.on('disconnect', updateConnectionStatus);
    socket.on('connect_error', updateConnectionStatus);

    // Estado inicial
    updateConnectionStatus();

    return () => {
      socket.off('connect', updateConnectionStatus);
      socket.off('disconnect', updateConnectionStatus);
      socket.off('connect_error', updateConnectionStatus);
    };
  }, [socketSingleton]);

  const joinCart = useCallback((cartId: string) => {
    socketSingleton.joinCart(cartId);
  }, [socketSingleton]);

  const leaveCart = useCallback((cartId: string) => {
    socketSingleton.leaveCart(cartId);
  }, [socketSingleton]);

  const onCartUpdate = useCallback((callback: (data: CartUpdateEvent) => void) => {
    socketSingleton.onCartUpdate(callback);
  }, [socketSingleton]);

  const offCartUpdate = useCallback((callback: (data: CartUpdateEvent) => void) => {
    socketSingleton.offCartUpdate(callback);
  }, [socketSingleton]);

  return {
    socket: socketSingleton.getSocket(),
    isConnected,
    joinCart,
    leaveCart,
    onCartUpdate,
    offCartUpdate,
  };
}
