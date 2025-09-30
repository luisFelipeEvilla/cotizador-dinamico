import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.mjs';


// Configuración de MongoDB
const mongoConnectionString = process.env.MONGODB_CONNSTRING;
const mongoDatabaseName = process.env.MONGODB_DBNAME;

if (!mongoConnectionString || !mongoDatabaseName) {
  console.error('❌ Error: MONGODB_CONNSTRING y MONGODB_DBNAME deben estar definidos en .env.local');
  process.exit(1);
}

async function createAdminUser() {
  try {
    // Conectar a MongoDB
    await mongoose.connect(mongoConnectionString, {
      dbName: mongoDatabaseName,
    });
    console.log('✅ Conectado a MongoDB');

    // Verificar si ya existe un administrador
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('⚠️  Ya existe un usuario administrador:', existingAdmin.email);
      process.exit(0);
    }

    // Crear usuario administrador
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    const adminUser = new User({
      name: 'Administrador',
      email: 'admin@cotizador.com',
      password: hashedPassword,
      role: 'admin',
      isActive: true,
    });

    await adminUser.save();
    console.log('✅ Usuario administrador creado exitosamente');
    console.log('📧 Email: admin@cotizador.com');
    console.log('🔑 Contraseña: admin123');
    console.log('⚠️  IMPORTANTE: Cambia la contraseña después del primer login');

  } catch (error) {
    console.error('❌ Error creando usuario administrador:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado de MongoDB');
  }
}

createAdminUser();
