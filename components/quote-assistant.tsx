"use client"

// import { useChat, type Message } from "ai/react"
import type { Quote } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Info, CheckCircle2 } from "lucide-react"
import { useEffect, useRef, useMemo, useState } from "react"
import { cn } from "@/lib/utils"

interface QuoteAssistantProps {
  quote: Quote
  status: string
}

// interface SystemMessage extends Message {
interface SystemMessage  {
  role: "data"
}

const statusMap: { [key: string]: string } = {
  viewing: "El cliente está revisando la cotización.",
  editing: "El cliente está modificando su pedido.",
  customizing: "El cliente está personalizando su pedido con un logotipo.",
  selectingPayment: "El cliente está eligiendo un método de pago.",
  awaitingConfirmation: "El cliente ha subido un comprobante de pago y está esperando la confirmación.",
  paid: "El cliente ha pagado la cotización con éxito.",
}

export function QuoteAssistant({ quote, status }: QuoteAssistantProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const prevStatus = useRef(status)
  const [systemMessages, setSystemMessages] = useState<SystemMessage[]>([])

  // const quoteContext = useMemo(
  //   () => ({
  //     id: quote.id,
  //     status: statusMap[status] || "Estado desconocido",
  //     total: quote.items.reduce((acc, item) => acc + item.price * item.quantity, 0),
  //   }),
  //   [quote.id, quote.items, status],
  // )

  // const { messages, input, handleInputChange, handleSubmit } = useChat({
  //   api: "/api/chat",
  //   body: {
  //     quoteContext,
  //   },
  //   initialMessages: useMemo(
  //     () => [
  //       {
  //         id: "initial-message",
  //         role: "assistant" as const,
  //         content: `¡Hola ${quote.customer.name}! Soy tu asistente virtual. Estoy aquí para ayudarte con la cotización #${quote.id}. Actualmente estás revisando tu pedido. ¿En qué puedo ayudarte?`,
  //       },
  //     ],
  //     [quote.customer.name, quote.id],
  //   ),
  //   onFinish: () => {
  //     scrollToBottom()
  //   },
  // })

  // useEffect(() => {
  //   if (prevStatus.current !== status) {
  //     let newStatusMessageContent = ""
  //     switch (status) {
  //       case "editing":
  //         newStatusMessageContent =
  //           "Ahora estás modificando tu pedido. Puedes cambiar la talla, color y cantidad. Haz clic en 'Confirmar y Pagar' cuando termines."
  //         break
  //       case "customizing":
  //         newStatusMessageContent =
  //           "¡Genial! Ahora personaliza tu pedido subiendo tu logo y eligiendo el tipo de estampado."
  //         break
  //       case "selectingPayment":
  //         newStatusMessageContent =
  //           "Personalización completada. Por favor, elige tu método de pago preferido para finalizar."
  //         break
  //       case "awaitingConfirmation":
  //         newStatusMessageContent = "Hemos recibido tu comprobante. Lo validaremos pronto. ¡Gracias por tu paciencia!"
  //         break
  //       case "paid":
  //         newStatusMessageContent = "¡Pago completado! Tu pedido ha sido procesado. Gracias por tu compra."
  //         break
  //     }

  //     if (newStatusMessageContent) {
  //       const newSystemMessage: SystemMessage = {
  //         id: `status-update-${status}-${Date.now()}`,
  //         role: "data",
  //         content: newStatusMessageContent,
  //         createdAt: new Date(),
  //       }
  //       setSystemMessages((prev) => [...prev, newSystemMessage])
  //     }
  //     prevStatus.current = status
  //   }
  // }, [status])

  // const allMessages = useMemo(() => {
  //   const combined = [...messages, ...systemMessages]
  //   return combined.sort((a, b) => {
  //     const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0)
  //     const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0)
  //     return dateA.getTime() - dateB.getTime()
  //   })
  // }, [messages, systemMessages])

  // useEffect(() => {
  //   scrollToBottom()
  // }, [allMessages])

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollViewport = scrollAreaRef.current.querySelector("div")
      if (scrollViewport) {
        scrollViewport.scrollTop = scrollViewport.scrollHeight
      }
    }
  }

  return (
    <></>
    // <Card className="h-full flex flex-col">
    //   <CardHeader>
    //     <CardTitle>Asistente de Cotización</CardTitle>
    //   </CardHeader>
    //   <CardContent className="flex-grow flex flex-col gap-4 overflow-hidden">
    //     <ScrollArea className="flex-grow pr-4 -mr-4" ref={scrollAreaRef}>
    //       <div className="space-y-4">
    //         {allMessages.map((m: Message) => {
    //           if (m.role === "data") {
    //             const isSuccess = m.content.includes("¡Pago completado!")
    //             return (
    //               <div
    //                 key={m.id}
    //                 className={cn(
    //                   "flex items-center gap-3 p-2.5 rounded-lg",
    //                   isSuccess
    //                     ? "bg-green-50 border-green-200 text-green-800"
    //                     : "bg-blue-50 border-blue-200 text-blue-800",
    //                 )}
    //               >
    //                 {isSuccess ? (
    //                   <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
    //                 ) : (
    //                   <Info className="w-5 h-5 flex-shrink-0" />
    //                 )}
    //                 <p className="text-sm">{m.content}</p>
    //               </div>
    //             )
    //           }
    //           return (
    //             <div key={m.id} className={`flex items-start gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
    //               {m.role === "assistant" && (
    //                 <Avatar className="w-8 h-8">
    //                   <AvatarImage src="/placeholder.svg?width=32&height=32" />
    //                   <AvatarFallback>A</AvatarFallback>
    //                 </Avatar>
    //               )}
    //               <div
    //                 className={`rounded-lg px-3 py-2 max-w-[80%] ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
    //               >
    //                 <p className="text-sm">{m.content}</p>
    //               </div>
    //               {m.role === "user" && (
    //                 <Avatar className="w-8 h-8">
    //                   <AvatarImage src="/placeholder-user.jpg" />
    //                   <AvatarFallback>{quote.customer.name.charAt(0)}</AvatarFallback>
    //                 </Avatar>
    //               )}
    //             </div>
    //           )
    //         })}
    //       </div>
    //     </ScrollArea>
    //     {/* <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t pt-4">
    //       <Input value={input} onChange={handleInputChange} placeholder="Escribe tu mensaje..." className="flex-grow" />
    //       <Button type="submit" size="icon" aria-label="Enviar mensaje">
    //         <Send className="w-4 h-4" />
    //       </Button>
    //     </form> */}
    //   </CardContent>
    // </Card>
  )
}
