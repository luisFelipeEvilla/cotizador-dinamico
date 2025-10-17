"use client";

import { WebSocketClient, ConnectionStatus } from "@/services/webSocket.service";
import { Message, WidgetConfig } from "@/types/config";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Send, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}



export function CompactChat({conversationId}: {conversationId: string }) {

  const widgetConfig: WidgetConfig = {
    widgetId: "zeroq-widget",
    tenantId: "zeroq",
    // conversationId: generateUUID(),
    conversationId: conversationId,
    theme: "light",
    colors: {
      primary: "#667eea",
      secondary: "#764ba2",
      background: "#ffffff",
      text: "#333333",
      accent: "#4CAF50",
    },
    mode: "bubble",
    position: "bottom-right",
    size: {
      width: "400px",
      height: "600px",
      minWidth: "300px",
      minHeight: "400px",
    },
    welcomeMessage: "¡Hola! Soy tu asistente ZeroQ. Revisa los productos y precios de tu cotización. Puedes ajustar las tallas y cantidades directamente. Si todo está correcto, presiona 'Siguiente'. Si necesitas agregar otro producto o tienes una consulta, escríbeme aquí.",
    placeholderText: "Escribe tu mensaje...",
    showNotifications: true,
    showConnectionStatus: true,
    enableSound: true,
    soundVolume: 0.3,
    enableBrowserNotifications: false,
    maxUnreadCount: 99,
    websocketUrl: "wss://axgbm3xwxg.execute-api.us-east-2.amazonaws.com/api",
    reconnectAttempts: 5,
    reconnectDelay: 1000,
  };
  // Usar singleton para evitar múltiples instancias
  const webSocketClient = useRef(WebSocketClient.getInstance(widgetConfig)).current;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isConnected: false,
    isConnecting: false,
    isJoined: false,
    reconnectAttempts: 0,
  });
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Definir handlers para este componente
    const handleConnectionUpdate = (status: ConnectionStatus) => {
      setConnectionStatus(status);
    };

    const handleConversationJoined = () => {
      console.log("Conversación unida - listo para enviar mensajes");
      setConnectionStatus((prev) => ({
        ...prev,
        isJoined: true,
      }));

      // Add welcome message solo si no hay mensajes
      setMessages((prev) => {
        if (prev.length === 0) {
          return [
            {
              id: "welcome-" + Date.now(),
              to: {
                id: "user",
                type: "user",
              },
              content: {
                type: "text",
                text: widgetConfig.welcomeMessage,
              },
              from: {
                type: "agent",
                id: "assistant",
                name: "ZeroQ Assistant",
              },
              timestamp: new Date(),
              status: "delivered",
            },
          ];
        }
        return prev;
      });
    };

    const handleMessageReceived = (message: Message) => {
      setMessages((prev) => [...prev, message]);
      setIsTyping(false);
    };

    const handleMessageSent = (message: Message) => {
      setMessages((prev) => [...prev, message]);
    };

    const handleAgentTyping = (typing: boolean) => {
      setIsTyping(typing);
    };

    // Registrar listeners
    webSocketClient.on("connection_update", handleConnectionUpdate);
    webSocketClient.on("conversation_joined", handleConversationJoined);
    webSocketClient.on("message_received", handleMessageReceived);
    webSocketClient.on("message_sent", handleMessageSent);
    webSocketClient.on("agent_typing", handleAgentTyping);

    // Conectar si no está conectado
    if (!webSocketClient.getStatus().isConnected) {
      console.log("Connecting to WebSocket");
      webSocketClient.connect();
    }

    // Cleanup: solo remover los listeners de este componente
    return () => {
      console.log("Cleaning up WebSocket listeners");
      webSocketClient.off("connection_update", handleConnectionUpdate);
      webSocketClient.off("conversation_joined", handleConversationJoined);
      webSocketClient.off("message_received", handleMessageReceived);
      webSocketClient.off("message_sent", handleMessageSent);
      webSocketClient.off("agent_typing", handleAgentTyping);
      // NO desconectamos porque es singleton y puede ser usado por otros componentes
    };
  }, [webSocketClient]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !connectionStatus.isJoined) return;

    const success = await webSocketClient.sendTextMessage(inputValue.trim());
    if (success) {
      setInputValue("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Card className="w-full">
      {/* Messages Area */}
      <ScrollArea className="h-full max-h-full p-4">
        <div className="space-y-3">
          {messages.map((message) => {
            const isUser = message.from.type === "user";
            return (
              <div
                key={message.id}
                className={cn("flex gap-2", isUser && "flex-row-reverse")}
              >
                <Avatar className="h-8 w-8 flex-shrink-0 bg-gradient-to-br from-purple-500 to-indigo-600">
                  <AvatarFallback className="bg-transparent text-white">
                    <Bot className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>

                <div
                  className={cn(
                    "flex-1 rounded-lg px-3 py-2 text-sm",
                    isUser
                      ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white ml-8"
                      : "bg-muted mr-8"
                  )}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {message.content.text}
                  </p>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex gap-2">
              <Avatar className="h-8 w-8 flex-shrink-0 bg-gradient-to-br from-purple-500 to-indigo-600">
                <AvatarFallback className="bg-transparent text-white">
                  <Bot className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-lg px-3 py-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t p-3">
        <div className="flex gap-2">
          <Input
            placeholder={widgetConfig.placeholderText}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!connectionStatus.isJoined}
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || !connectionStatus.isJoined}
            size="icon"
            className="bg-gradient-to-br from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 flex-shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        {!connectionStatus.isJoined && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            {connectionStatus.isConnecting
              ? "Conectando al chat..."
              : "Sin conexión - Reintentando..."}
          </p>
        )}
      </div>
    </Card>
  );
}

