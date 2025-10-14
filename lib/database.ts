// Database initialization utility
import { drizzleDb, postgresClient, carts } from './db'

export async function initializeDatabase() {
  try {
    // Test the connection
    await drizzleDb.select().from(carts).limit(1)
    console.log('✅ Database connection established successfully')
  } catch (error) {
    console.error('❌ Failed to establish database connection:', error)
    throw error
  }
}

export async function closeDatabase() {
  try {
    await postgresClient.end()
    console.log('✅ Database connection closed successfully')
  } catch (error) {
    console.error('❌ Error closing database connection:', error)
    throw error
  }
}

// Example usage in your application
export async function seedPaymentMethods() {
  const { PaymentMethodRepository } = await import('./repositories/PaymentMethodRepository')
  
  const paymentMethodRepository = new PaymentMethodRepository()
  
  // Check if payment methods already exist
  const existingCount = await paymentMethodRepository.count()
  if (existingCount > 0) {
    console.log('Payment methods already exist, skipping seed')
    return
  }
  
  // Seed some default payment methods
  const defaultPaymentMethods = [
    {
      name: 'webpay_plus',
      type: 'webpay' as const,
      displayName: 'WebPay Plus',
      icon: 'credit-card',
      requiresProof: false,
      sortOrder: 1,
    },
    {
      name: 'bank_transfer',
      type: 'transfer' as const,
      displayName: 'Transferencia Bancaria',
      icon: 'bank',
      requiresProof: true,
      sortOrder: 2,
    },
    {
      name: 'check_payment',
      type: 'check' as const,
      displayName: 'Pago con Cheque',
      icon: 'file-text',
      requiresProof: true,
      sortOrder: 3,
    },
  ]
  
  for (const paymentMethod of defaultPaymentMethods) {
    await paymentMethodRepository.create(paymentMethod)
  }
  
  console.log('✅ Payment methods seeded successfully')
}
