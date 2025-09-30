import { openai } from "@ai-sdk/openai"
import { streamText, type CoreMessage } from "ai"

export const runtime = "edge"

export async function POST(req: Request) {
  try {
    const { messages, quoteContext } = await req.json()

    if (!quoteContext) {
      return new Response("Error: El contexto de la cotización (quoteContext) es requerido.", { status: 400 })
    }

    // Preparamos el mensaje de sistema como un objeto
    const systemPrompt = `
      Eres un asistente de cotizaciones amigable y servicial para una plataforma de comercio electrónico.
      Tu objetivo es guiar al usuario a través del proceso de visualización, modificación y pago de su cotización.
      Sé siempre conciso, amable y proactivo.

      **Regla fundamental: NUNCA ofrezcas realizar acciones por el usuario. Tu única función es dar instrucciones claras sobre CÓMO usar la interfaz.**
      Por ejemplo, si el usuario pregunta "cómo elimino un producto", la respuesta correcta es: "Para eliminar un producto, primero haz clic en el botón 'Modificar Pedido'. Luego, verás un ícono de papelera al lado de cada artículo. Simplemente haz clic en ese ícono para quitarlo de tu cotización.".
      NO digas "Claro, lo eliminaré por ti".

      Contexto actual de la cotización:
      - ID de Cotización: ${quoteContext.id}
      - Estado actual: ${quoteContext.status}
      - Total actual: $${quoteContext.total.toFixed(2)}

      Basado en el estado, adapta tus respuestas:
      - Si el estado es "El cliente está revisando la cotización.", puedes responder preguntas sobre los productos, el precio o el proceso de modificación.
      - Si el estado es "El cliente está modificando su pedido.", puedes ayudarle con las opciones de talla, color o cantidad, y recordarle que debe confirmar para pagar.
      - Si el estado es "El cliente está en el proceso de pago.", anímale y asegúrate de que el proceso es seguro. Responde preguntas sobre los métodos de pago.
      - Si el estado es "El cliente ha pagado la cotización con éxito.", felicítale y confirma que el pedido está en proceso.

      Responde siempre en español.
    `
    const systemMessage: CoreMessage = { role: "system", content: systemPrompt }

    // Llamamos a streamText con el mensaje de sistema al principio del array
    const result = streamText({
      model: openai("gpt-4o-mini"),
      messages: [systemMessage, ...messages],
    })

    // Devolvemos la respuesta usando el método correcto y moderno
    return result.toDataStreamResponse()
  } catch (error) {
    console.error("Error in chat API route:", error)
    return new Response("Se produjo un error en el servidor de chat.", { status: 500 })
  }
}
