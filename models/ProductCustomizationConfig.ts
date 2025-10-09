import mongoose, { Document, Schema } from 'mongoose';

export interface ICustomizationField {
  id: string;
  name: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'file' | 'color' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[]; // Para campos de tipo select
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  order: number;
}

export interface IProductCustomizationConfig extends Document {
  productId: string;
  isCustomizable: boolean;
  fields: ICustomizationField[];
  settings: {
    allowMultipleGroups: boolean;
    maxGroups?: number;
    requireApproval: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const CustomizationFieldSchema = new Schema<ICustomizationField>({
  id: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['text', 'textarea', 'select', 'checkbox', 'file', 'color', 'number'],
  },
  label: {
    type: String,
    required: true,
  },
  placeholder: {
    type: String,
  },
  required: {
    type: Boolean,
    default: false,
  },
  options: [{
    type: String,
  }],
  validation: {
    min: Number,
    max: Number,
    pattern: String,
  },
  order: {
    type: Number,
    required: true,
  },
});

const ProductCustomizationConfigSchema = new Schema<IProductCustomizationConfig>({
  productId: {
    type: String,
    required: true,
    unique: true,
    ref: 'Product',
  },
  isCustomizable: {
    type: Boolean,
    default: false,
  },
  fields: [CustomizationFieldSchema],
  settings: {
    allowMultipleGroups: {
      type: Boolean,
      default: true,
    },
    maxGroups: {
      type: Number,
    },
    requireApproval: {
      type: Boolean,
      default: false,
    },
  },
}, {
  timestamps: true,
});

// Índice para búsquedas por productId
ProductCustomizationConfigSchema.index({ productId: 1 });

export default mongoose.models.ProductCustomizationConfig || 
  mongoose.model<IProductCustomizationConfig>('ProductCustomizationConfig', ProductCustomizationConfigSchema);
