'use client';

import { useSocket } from '@/hooks/use-socket';
import { Badge } from '@/components/ui/badge';
import { Wifi, WifiOff } from 'lucide-react';

export function CartWebSocketStatus() {
  const { isConnected } = useSocket();

  return (
    <div className="flex items-center gap-2">
      {isConnected ? (
        <Badge variant="default" className="bg-green-500 hover:bg-green-600">
          <Wifi className="h-3 w-3 mr-1" />
          Tiempo real
        </Badge>
      ) : (
        <Badge variant="secondary">
          <WifiOff className="h-3 w-3 mr-1" />
          Sin conexión
        </Badge>
      )}
    </div>
  );
}
