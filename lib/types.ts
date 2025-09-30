export interface QuoteItem {
  id: string
  sku: string
  name: string
  price: number
  size: string
  color: string
  quantity: number
  imageUrl: string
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
  variantIndex: number
  name: string
  sku: string
  size?: string
  color?: string
  price: number
  quantity: number
  imageUrl?: string
  maxStock: number
}

export interface Cart {
  items: CartItem[]
  totalItems: number
  totalPrice: number
}

// Tipos para productos en el catálogo
export interface ProductVariant {
  size?: string;
  color?: string;
  price: number;
  stock: number;
  isActive: boolean;
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  sku: string;
  category: string;
  brand?: string;
  variants: ProductVariant[];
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