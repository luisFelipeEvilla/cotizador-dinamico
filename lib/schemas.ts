import * as z from "zod";

// Schema para imagen de producto
export const productImageSchema = z.object({
  id: z.string(),
  url: z.string(),
  key: z.string(),
  order: z.number(),
  isMain: z.boolean().optional(),
});

// Schema principal del producto
export const productSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100, "Máximo 100 caracteres"),
  description: z.string().max(500, "Máximo 500 caracteres").optional(),
  sku: z.string().min(1, "El SKU es requerido").max(50, "Máximo 50 caracteres"),
  category: z.string().min(1, "La categoría es requerida"),
  brand: z.string().optional(),
  size: z.string().optional().transform(val => val === "none" ? undefined : val),
  color: z.string().optional().transform(val => val === "none" ? undefined : val),
  price: z.number().min(0, "El precio debe ser mayor o igual a 0"),
  stock: z.number().min(0, "El stock debe ser mayor o igual a 0"),
  tags: z.array(z.string()).optional(),
  images: z.array(productImageSchema).optional(),
  isActive: z.boolean().default(true),
});

// Schema para crear producto (sin ID)
export const createProductSchema = productSchema;

// Schema para actualizar producto (todos los campos opcionales excepto los requeridos)
export const updateProductSchema = productSchema.partial().extend({
  name: z.string().min(1, "El nombre es requerido").max(100, "Máximo 100 caracteres").optional(),
  sku: z.string().min(1, "El SKU es requerido").max(50, "Máximo 50 caracteres").optional(),
  category: z.string().min(1, "La categoría es requerida").optional(),
  price: z.number().min(0, "El precio debe ser mayor o igual a 0").optional(),
  stock: z.number().min(0, "El stock debe ser mayor o igual a 0").optional(),
});

// Schema para categoría
export const categorySchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100, "Máximo 100 caracteres"),
  slug: z.string().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().default(0),
});

// Schema para usuario
export const userSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100, "Máximo 100 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  role: z.enum(["admin", "user"]).default("user"),
  isActive: z.boolean().default(true),
});

// Schema para actualizar usuario (sin contraseña requerida)
export const updateUserSchema = userSchema.partial().extend({
  email: z.string().email("Email inválido").optional(),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").optional(),
});

// Schema para login
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

// Schema para método de pago
export const paymentMethodSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(50, "Máximo 50 caracteres"),
  type: z.enum(["webpay", "transfer", "check"], {
    required_error: "El tipo es requerido",
  }),
  displayName: z.string().min(1, "El nombre de visualización es requerido").max(100, "Máximo 100 caracteres"),
  icon: z.string().min(1, "El icono es requerido"),
  isActive: z.boolean().default(true),
  requiresProof: z.boolean().default(false),
  sortOrder: z.number().default(0),
});

// Schema para actualizar método de pago
export const updatePaymentMethodSchema = paymentMethodSchema.partial().extend({
  name: z.string().min(1, "El nombre es requerido").max(50, "Máximo 50 caracteres").optional(),
  type: z.enum(["webpay", "transfer", "check"]).optional(),
  displayName: z.string().min(1, "El nombre de visualización es requerido").max(100, "Máximo 100 caracteres").optional(),
  icon: z.string().min(1, "El icono es requerido").optional(),
});

// Schema para campo de personalización
export const customizationFieldSchema = z.object({
  id: z.string().min(1, "El ID del campo es requerido"),
  name: z.string().min(1, "El nombre del campo es requerido").max(50, "Máximo 50 caracteres"),
  type: z.enum(["text", "textarea", "select", "checkbox", "file", "color", "number"], {
    required_error: "El tipo de campo es requerido",
  }),
  label: z.string().min(1, "La etiqueta es requerida").max(100, "Máximo 100 caracteres"),
  placeholder: z.string().optional(),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
  validation: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
    pattern: z.string().optional(),
  }).optional(),
  order: z.number().min(0, "El orden debe ser mayor o igual a 0"),
});

// Schema para configuración de personalización de producto
export const productCustomizationConfigSchema = z.object({
  productId: z.string().min(1, "El ID del producto es requerido"),
  isCustomizable: z.boolean().default(false),
  fields: z.array(customizationFieldSchema).default([]),
  settings: z.object({
    allowMultipleGroups: z.boolean().default(true),
    maxGroups: z.number().min(1).optional(),
    requireApproval: z.boolean().default(false),
  }).default({
    allowMultipleGroups: true,
    requireApproval: false,
  }),
});

// Schema para actualizar configuración de personalización
export const updateProductCustomizationConfigSchema = productCustomizationConfigSchema.partial().extend({
  _id: z.string().optional(),
});

// Tipos TypeScript derivados de los schemas
export type ProductFormData = z.infer<typeof productSchema>;
export type ProductImage = z.infer<typeof productImageSchema>;
export type CreateProductData = z.infer<typeof createProductSchema>;
export type UpdateProductData = z.infer<typeof updateProductSchema>;
export type CategoryData = z.infer<typeof categorySchema>;
export type UserData = z.infer<typeof userSchema>;
export type UpdateUserData = z.infer<typeof updateUserSchema>;
export type LoginData = z.infer<typeof loginSchema>;
export type PaymentMethodData = z.infer<typeof paymentMethodSchema>;
export type UpdatePaymentMethodData = z.infer<typeof updatePaymentMethodSchema>;
export type CustomizationField = z.infer<typeof customizationFieldSchema>;
export type ProductCustomizationConfig = z.infer<typeof productCustomizationConfigSchema>;
export type UpdateProductCustomizationConfig = z.infer<typeof updateProductCustomizationConfigSchema>;
