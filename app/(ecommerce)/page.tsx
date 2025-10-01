import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ArrowRight, Zap, List, ShoppingCart } from "lucide-react"
import { QuotesList } from "@/components/quote/quotes-list"
import type { Quote, QuoteItem } from "@/lib/types"

// --- Función para generar datos de cotización aleatorios ---
function generateRandomQuote(): Quote {
  const productPool = [
    { name: "Camiseta de Algodón Premium", skuPrefix: "TS-COT", price: 25.0 },
    { name: "Jeans Modernos Slim Fit", skuPrefix: "JN-MDN", price: 55.0 },
    { name: "Zapatillas Deportivas", skuPrefix: "SNK-SPT", price: 89.99 },
    { name: "Sudadera con Capucha", skuPrefix: "HD-GRY", price: 45.5 },
    { name: "Chaqueta de Cuero", skuPrefix: "JKT-LTH", price: 120.0 },
    { name: "Pantalones Chinos", skuPrefix: "PN-CHN", price: 49.5 },
  ]
  const colors = ["Azul", "Negro", "Blanco", "Rojo", "Gris", "Verde"]
  const sizes = ["XS", "S", "M", "L", "XL"]

  const numItems = Math.floor(Math.random() * 3) + 2 // Entre 2 y 4 items
  const items: QuoteItem[] = []

  for (let i = 0; i < numItems; i++) {
    const product = productPool[Math.floor(Math.random() * productPool.length)]
    const color = colors[Math.floor(Math.random() * colors.length)]
    const size = sizes[Math.floor(Math.random() * sizes.length)]
    items.push({
      id: `prod-${Date.now()}-${i}`,
      sku: `${product.skuPrefix}-${color.substring(0, 3).toUpperCase()}-${size}`,
      name: product.name,
      price: product.price,
      size,
      color,
      quantity: Math.floor(Math.random() * 3) + 1,
      imageUrl: "/placeholder.svg?width=64&height=64",
    })
  }

  return {
    id: `QT-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`,
    customer: { name: "Cliente Aleatorio" },
    items,
    status: "Pendiente",
  }
}

export default function HomePage() {
  // Generamos la cotización aleatoria en el servidor
  const randomQuote = generateRandomQuote()
  // La convertimos a JSON y luego a Base64 para la URL
  const payload = Buffer.from(JSON.stringify(randomQuote)).toString("base64")

  const staticQuoteToken = "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8"

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Cotizador Pro</h1>
          <p className="text-lg text-muted-foreground mb-6">
            Gestiona y visualiza todas tus cotizaciones de manera eficiente
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <Button asChild size="lg">
            <Link href={`/quote/${staticQuoteToken}`}>
              Ver Cotización de Ejemplo
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href={`/quote/${payload}`}>
              Generar Cotización Aleatoria
              <Zap className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/products">
              Ver Productos
              <ShoppingCart className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/cart">
              Mi Carrito
              <List className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>

        {/* Quotes List */}
        <QuotesList />
      </div>
    </div>
  )
}
