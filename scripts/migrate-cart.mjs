import connectToDatabase from '../lib/mongodb.mjs';
import Cart from '../models/Cart.mjs';

async function migrateCart() {
  try {
    console.log('🔄 Iniciando migración de carritos...');
    
    await connectToDatabase();
    console.log('✅ Conectado a la base de datos');
    
    // Crear índices para optimizar consultas
    await Cart.collection.createIndex({ userId: 1 }, { unique: true });
    console.log('✅ Índice único creado para userId');
    
    await Cart.collection.createIndex({ createdAt: 1 });
    console.log('✅ Índice creado para createdAt');
    
    await Cart.collection.createIndex({ updatedAt: 1 });
    console.log('✅ Índice creado para updatedAt');
    
    console.log('🎉 Migración de carritos completada exitosamente');
  } catch (error) {
    console.error('❌ Error durante la migración:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

migrateCart();
