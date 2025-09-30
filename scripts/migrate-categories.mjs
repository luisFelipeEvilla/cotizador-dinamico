import mongoose from 'mongoose';
import connectDB from '../lib/mongodb.js';

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: [50, 'El nombre no puede exceder 50 caracteres'],
    unique: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [200, 'La descripción no puede exceder 200 caracteres']
  },
  image: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  sortOrder: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);

async function migrateCategories() {
  try {
    await connectDB();
    console.log('Conectado a MongoDB');

    // Obtener todas las categorías que no tienen slug
    const categoriesWithoutSlug = await Category.find({ 
      $or: [
        { slug: { $exists: false } },
        { slug: null },
        { slug: '' }
      ]
    });

    console.log(`Encontradas ${categoriesWithoutSlug.length} categorías sin slug`);

    for (const category of categoriesWithoutSlug) {
      let baseSlug = category.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remover acentos
        .replace(/[^a-z0-9\s-]/g, '') // Remover caracteres especiales
        .replace(/\s+/g, '-') // Reemplazar espacios con guiones
        .replace(/-+/g, '-') // Reemplazar múltiples guiones con uno solo
        .trim(); // Remover guiones al inicio y final

      // Asegurar que el slug sea único
      let slug = baseSlug;
      let counter = 1;
      
      while (true) {
        const existingCategory = await Category.findOne({ 
          slug: slug,
          _id: { $ne: category._id }
        });
        
        if (!existingCategory) {
          break;
        }
        
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      // Actualizar la categoría con el nuevo slug
      await Category.findByIdAndUpdate(category._id, { slug });
      console.log(`Actualizada categoría "${category.name}" con slug "${slug}"`);
    }

    console.log('Migración completada exitosamente');
  } catch (error) {
    console.error('Error durante la migración:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Desconectado de MongoDB');
  }
}

migrateCategories();
