import { config } from 'dotenv';
import { resolve } from 'path';

// Cargar variables de entorno
config({ path: resolve(process.cwd(), '.env') });

import connectDB from '../lib/mongodb';
import PaymentMethod from '../models/PaymentMethod';

const defaultPaymentMethods = [
  {
    name: 'webpay',
    type: 'webpay' as const,
    displayName: 'Pago con Tarjeta (Webpay)',
    icon: 'CreditCard',
    isActive: true,
    requiresProof: false,
    sortOrder: 1,
  },
  {
    name: 'transfer',
    type: 'transfer' as const,
    displayName: 'Transferencia Bancaria',
    icon: 'Banknote',
    isActive: true,
    requiresProof: true,
    sortOrder: 2,
  },
  {
    name: 'check',
    type: 'check' as const,
    displayName: 'Cheque',
    icon: 'Receipt',
    isActive: true,
    requiresProof: true,
    sortOrder: 3,
  },
];

async function initPaymentMethods() {
  try {
    console.log('Conectando a la base de datos...');
    await connectDB();
    console.log('Conectado exitosamente');

    console.log('Inicializando métodos de pago por defecto...');
    
    for (const methodData of defaultPaymentMethods) {
      // Buscar si ya existe un método con este nombre
      const existingMethod = await PaymentMethod.findOne({ name: methodData.name });
      
      if (existingMethod) {
        console.log(`✓ Método ya existe: ${methodData.displayName}`);
      } else {
        const method = new PaymentMethod(methodData);
        await method.save();
        console.log(`✓ Método creado: ${methodData.displayName}`);
      }
    }

    console.log('✅ Métodos de pago inicializados correctamente');
  } catch (error) {
    console.error('❌ Error al inicializar métodos de pago:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

initPaymentMethods();
