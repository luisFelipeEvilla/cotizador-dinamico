import mongoose, { Document, Schema } from 'mongoose';

export interface ICompanyConfig extends Document {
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
  createdAt: Date;
  updatedAt: Date;
}

const CompanyConfigSchema = new Schema<ICompanyConfig>({
  companyName: {
    type: String,
    required: true,
    trim: true,
  },
  logoUrl: {
    type: String,
    trim: true,
  },
  logoAlt: {
    type: String,
    trim: true,
    default: 'Company Logo',
  },
  primaryColor: {
    type: String,
    trim: true,
    default: '#1e40af', // blue-800
  },
  secondaryColor: {
    type: String,
    trim: true,
    default: '#64748b', // slate-500
  },
  tagline: {
    type: String,
    trim: true,
  },
  contactEmail: {
    type: String,
    trim: true,
  },
  contactPhone: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Índice único para asegurar que solo haya una configuración activa
CompanyConfigSchema.index({ isActive: 1 }, { unique: true, partialFilterExpression: { isActive: true } });

export default mongoose.models.CompanyConfig || mongoose.model<ICompanyConfig>('CompanyConfig', CompanyConfigSchema);
