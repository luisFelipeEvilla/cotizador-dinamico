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
