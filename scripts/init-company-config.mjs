import mongoose from 'mongoose';
import { mongoConnectionString, mongoDatabaseName } from '../lib/config.js';

// Conectar a MongoDB
async function connectDB() {
  try {
    await mongoose.connect(mongoConnectionString, {
      dbName: mongoDatabaseName,
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

// Esquema de CompanyConfig
const CompanyConfigSchema = new mongoose.Schema({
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
    default: '#1e40af',
  },
  secondaryColor: {
    type: String,
    trim: true,
    default: '#64748b',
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

const CompanyConfig = mongoose.model('CompanyConfig', CompanyConfigSchema);

async function initCompanyConfig() {
  try {
    await connectDB();

    // Verificar si ya existe una configuración
    const existingConfig = await CompanyConfig.findOne({ isActive: true });
    
    if (existingConfig) {
      console.log('Ya existe una configuración de empresa activa:', existingConfig.companyName);
      return;
    }

    // Crear configuración por defecto
    const defaultConfig = new CompanyConfig({
      companyName: 'ZEROQ',
      logoUrl: '/logo-zeroq.svg',
      logoAlt: 'ZEROQ Logo',
      primaryColor: '#1e40af',
      secondaryColor: '#64748b',
      tagline: 'skip the line',
      isActive: true,
    });

    await defaultConfig.save();
    console.log('Configuración de empresa inicializada correctamente:', defaultConfig.companyName);
  } catch (error) {
    console.error('Error initializing company config:', error);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
}

initCompanyConfig();
