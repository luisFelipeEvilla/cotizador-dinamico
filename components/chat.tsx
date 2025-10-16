"use client";

import { WebSocketClient, ConnectionStatus } from "@/services/webSocket.service";
import { Message, WidgetConfig } from "@/types/config";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Send, Bot, User, Wifi, WifiOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const widgetConfig: WidgetConfig = {
  widgetId: "zeroq-widget",
  tenantId: "zeroq",
  conversationId: generateUUID(),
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
  welcomeMessage: "¡Hola! ¿En qué puedo ayudarte?",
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

export function Chat() {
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
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll al último mensaje
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    console.log("Setting up WebSocket listeners");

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

    const handleError = (error: string) => {
      console.error("Error del chat:", error);
    };

    // Registrar listeners
    webSocketClient.on("connection_update", handleConnectionUpdate);
    webSocketClient.on("conversation_joined", handleConversationJoined);
    webSocketClient.on("message_received", handleMessageReceived);
    webSocketClient.on("message_sent", handleMessageSent);
    webSocketClient.on("agent_typing", handleAgentTyping);
    webSocketClient.on("error", handleError);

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
      webSocketClient.off("error", handleError);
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

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto bg-background">
      {/* Header */}
      <Card className="rounded-none border-x-0 border-t-0 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 bg-gradient-to-br from-purple-500 to-indigo-600">
              <AvatarFallback className="bg-transparent text-white">
                <Bot className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-semibold text-lg">Asistente ZeroQ</h2>
              <p className="text-xs text-muted-foreground">
                {connectionStatus.isJoined
                  ? "En línea"
                  : connectionStatus.isConnecting
                  ? "Conectando..."
                  : "Desconectado"}
              </p>
            </div>
          </div>

          {/* Connection Status Badge */}
          <Badge
            variant={connectionStatus.isJoined ? "default" : "secondary"}
            className={cn(
              "gap-1.5",
              connectionStatus.isJoined &&
                "bg-green-500 hover:bg-green-600 text-white"
            )}
          >
            {connectionStatus.isConnecting ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : connectionStatus.isJoined ? (
              <Wifi className="h-3 w-3" />
            ) : (
              <WifiOff className="h-3 w-3" />
            )}
            {connectionStatus.isConnecting
              ? "Conectando"
              : connectionStatus.isJoined
              ? "Conectado"
              : "Sin conexión"}
          </Badge>
        </div>
      </Card>

      {/* Messages Area */}
      <ScrollArea className="flex-1 px-6 py-4">
        <div className="space-y-4">
          {/* Welcome Message */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 p-6 mb-4">
                <Bot className="h-12 w-12 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                {widgetConfig.welcomeMessage}
              </h3>
              <p className="text-muted-foreground text-sm max-w-md">
                Estoy aquí para ayudarte con tus consultas. Escribe un mensaje
                para comenzar.
              </p>
            </div>
          )}

          {/* Messages */}
          {messages.map((message) => {
            const isUser = message.from.type === "user";
            return (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
                  isUser && "flex-row-reverse"
                )}
              >
                <Avatar className={cn("h-8 w-8 mt-1", isUser && "bg-primary")}>
                  <AvatarFallback>
                    {isUser ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </AvatarFallback>
                </Avatar>

                <div
                  className={cn(
                    "flex flex-col gap-1 max-w-[70%]",
                    isUser && "items-end"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-2.5 shadow-sm",
                      isUser
                        ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-br-sm"
                        : "bg-muted rounded-bl-sm"
                    )}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content.text}
                    </p>
                  </div>

                  <div
                    className={cn(
                      "flex items-center gap-2 px-2",
                      isUser && "flex-row-reverse"
                    )}
                  >
                    <span className="text-xs text-muted-foreground">
                      {formatTime(message.timestamp)}
                    </span>
                    {isUser && (
                      <span className="text-xs text-muted-foreground">
                        {message.status === "sending" && "Enviando..."}
                        {message.status === "sent" && "✓"}
                        {message.status === "delivered" && "✓✓"}
                        {message.status === "read" && "✓✓"}
                        {message.status === "error" && "Error"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3 animate-in fade-in duration-200">
              <Avatar className="h-8 w-8 mt-1">
                <AvatarFallback>
                  <Bot className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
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
      <Card className="rounded-none border-x-0 border-b-0 px-6 py-4">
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
            className="bg-gradient-to-br from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700"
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
      </Card>
    </div>
  );
}
