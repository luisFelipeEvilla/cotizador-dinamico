import mongoose, { Document, Schema } from 'mongoose';

export interface IProductImage {
  id: string;
  url: string;
  key: string;
  order: number;
  isMain?: boolean;
}

export interface IProduct extends Document {
  name: string;
  description?: string;
  sku: string;
  category: string;
  brand?: string;
  variants: {
    size?: string;
    color?: string;
    price: number;
    stock: number;
    isActive: boolean;
  }[];
  images?: IProductImage[];
  tags?: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: {
    type: String,
    required: [true, 'El nombre del producto es requerido'],
    trim: true,
    maxlength: [100, 'El nombre no puede exceder 100 caracteres']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'La descripción no puede exceder 500 caracteres']
  },
  sku: {
    type: String,
    required: [true, 'El SKU es requerido'],
    unique: true,
    trim: true,
    uppercase: true
  },
  category: {
    type: String,
    required: [true, 'La categoría es requerida']
  },
  brand: {
    type: String,
    trim: true
  },
  variants: [{
    size: {
      type: String,
      trim: true
    },
    color: {
      type: String,
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'El precio es requerido'],
      min: [0, 'El precio no puede ser negativo']
    },
    stock: {
      type: Number,
      required: [true, 'El stock es requerido'],
      min: [0, 'El stock no puede ser negativo'],
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  images: [{
    id: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true,
      trim: true
    },
    key: {
      type: String,
      required: true,
      trim: true
    },
    order: {
      type: Number,
      required: true,
      default: 0
    },
    isMain: {
      type: Boolean,
      default: false
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Índices para mejorar el rendimiento de las consultas
// sku ya tiene índice único por la propiedad unique: true
ProductSchema.index({ category: 1 });
ProductSchema.index({ name: 'text', description: 'text' });
ProductSchema.index({ isActive: 1 });

// Middleware para generar SKU automáticamente si no se proporciona
ProductSchema.pre('save', async function(next) {
  if (!this.sku) {
    const categoryPrefix = this.category.substring(0, 3).toUpperCase();
    const count = await mongoose.model('Product').countDocuments({ category: this.category });
    this.sku = `${categoryPrefix}-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
