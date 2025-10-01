import { config } from 'dotenv';
import { resolve } from 'path';

// Cargar variables de entorno
config({ path: resolve(process.cwd(), '.env') });


import connectDB from '../lib/mongodb';
import Product from '../models/Product';


async function migrateProducts() {
  try {
    console.log('🔄 Conectando a la base de datos...');

    await connectDB();
    console.log('✅ Conectado a MongoDB');

    console.log('🔄 Migrando productos...');
    
    // Obtener todos los productos con variantes
    const products = await Product.find({ variants: { $exists: true, $ne: [] } });
    console.log(`📦 Encontrados ${products.length} productos con variantes`);

    let migrated = 0;
    let skipped = 0;

    for (const product of products) {
      try {
        // Si el producto tiene variantes, crear productos individuales
        console.log('migrating product', product.variants);
        if (product.variants && product.variants.length > 0) {
          console.log('migrating product variants', product.variants);
          for (let i = 0; i < product.variants.length; i++) {
            const variant = product.variants[i];
            
            // Crear un nuevo producto para cada variante
            const newProduct = new Product({
              name: `${product.name}${variant.size ? ` - Talla ${variant.size}` : ''}${variant.color ? ` - ${variant.color}` : ''}`,
              description: product.description,
              sku: `${product.sku}-${i + 1}`, // Agregar sufijo para diferenciar
              category: product.category,
              brand: product.brand,
              size: variant.size || undefined,
              color: variant.color || undefined,
              price: variant.price,
              stock: variant.stock,
              images: product.images || [],
              tags: product.tags || [],
              isActive: variant.isActive && product.isActive,
              createdAt: product.createdAt,
              updatedAt: new Date()
            });

            await newProduct.save();
            migrated++;
            console.log(`✅ Migrado: ${newProduct.name} (${newProduct.sku})`);
          }

          // Eliminar el producto original con variantes
          await Product.findByIdAndDelete(product._id);
          console.log(`🗑️ Eliminado producto original: ${product.name}`);
        } else {
          skipped++;
          console.log(`⏭️ Saltado: ${product.name} (sin variantes)`);
        }
      } catch (error) {
        console.error(`❌ Error migrando producto ${product.name}:`, error);
      }
    }

    console.log('\n📊 Resumen de migración:');
    console.log(`✅ Productos migrados: ${migrated}`);
    console.log(`⏭️ Productos saltados: ${skipped}`);
    console.log('🎉 Migración completada');

  } catch (error) {
    console.error('❌ Error durante la migración:', error);
  } finally {
    process.exit(0);
  }
}

// Ejecutar migración
migrateProducts();
