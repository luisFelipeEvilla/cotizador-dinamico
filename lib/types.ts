export interface QuoteItem {
  id: string
  sku: string
  name: string
  price: number
  size?: string
  color?: string
  quantity: number
  imageUrl?: string
  customizationValues?: Record<string, any>
  substitutedFrom?: {
    sku: string
    name: string
  }
}

export interface Quote {
  id: string
  customer: {
    name: string
  }
  items: QuoteItem[]
  unavailableItems?: Omit<QuoteItem, "price" | "quantity">[]
  status: "Pendiente" | "Pagado" | "Pendiente de Confirmación"
}

// Tipos para la personalización por grupos actualizados
export interface CustomizationSettings {
  logoFile: File | null
  logoPreview: string | null
  type: "print" | "embroidery"
  threadColor?: string
  threadType?: string
  // Nuevos campos para posición y dimensiones
  position?: string
  dimensionPreset?: string
  customWidth?: number
  customHeight?: number
  // Campos dinámicos de personalización
  dynamicFields?: Record<string, any>
}

export interface CustomizationGroup {
  id: string
  productIds: string[]
  settings: CustomizationSettings
}

// Tipos para el carrito de compras
export interface CartItem {
  id: string
  productId: string
  name: string
  sku: string
  size?: string
  color?: string
  price: number
  quantity: number
  imageUrl?: string
  maxStock: number
  customizationValues?: Record<string, any>
}

export interface Cart {
  _id?: string
  id?: string
  items: CartItem[]
  totalItems: number
  totalPrice: number
  createdAt?: string
  updatedAt?: string
}

// Función para convertir CartItem a QuoteItem
export function cartItemToQuoteItem(cartItem: CartItem): QuoteItem {
  return {
    id: cartItem.id,
    sku: cartItem.sku,
    name: cartItem.name,
    price: cartItem.price,
    size: cartItem.size,
    color: cartItem.color,
    quantity: cartItem.quantity,
    imageUrl: cartItem.imageUrl,
    customizationValues: cartItem.customizationValues,
  }
}

// Función para convertir Cart a Quote
export function cartToQuote(cart: Cart, customerName: string = "Cliente"): Quote {
  return {
    id: cart._id || cart.id || "",
    customer: { name: customerName },
    items: cart.items.map(cartItemToQuoteItem),
    status: "Pendiente",
  }
}

// Tipos para productos en el catálogo
export interface Product {
  _id: string;
  name: string;
  description?: string;
  sku: string;
  category: string;
  brand?: string;
  size?: string;
  color?: string;
  price: number;
  stock: number;
  images?: string[];
  tags?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Tipos para configuración de empresa
export interface CompanyConfig {
  _id: string;
  companyName: string;
  logoUrl?: string;
  logoAlt?: string;
  primaryColor?: string;
  secondaryColor?: string;
  tagline?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}