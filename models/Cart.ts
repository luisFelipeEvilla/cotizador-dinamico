import mongoose, { Schema, Document } from 'mongoose';

export interface ICartItem {
  id: string;
  productId: string;
  name: string;
  sku: string;
  size?: string;
  color?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  maxStock: number;
}

export interface ICart extends Document {
  userId: string;
  items: ICartItem[];
  totalItems: number;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>({
  id: { type: String, required: true },
  productId: { type: String, required: true },
  name: { type: String, required: true },
  sku: { type: String, required: true },
  size: { type: String },
  color: { type: String },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  imageUrl: { type: String },
  maxStock: { type: Number, required: true },
}, { _id: false });

const CartSchema = new Schema<ICart>({
  userId: { type: String, required: true, unique: true },
  items: [CartItemSchema],
  totalItems: { type: Number, default: 0 },
  totalPrice: { type: Number, default: 0 },
}, {
  timestamps: true,
});

// Middleware para calcular totales antes de guardar
CartSchema.pre('save', function(next) {
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.totalPrice = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  next();
});

export default mongoose.models.Cart || mongoose.model<ICart>('Cart', CartSchema);
