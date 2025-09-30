import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Category, { generateSlug } from '@/models/Category';

// GET - Obtener todas las categorías
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get('isActive');
    const sortBy = searchParams.get('sortBy') || 'sortOrder';

    const query: any = {};
    if (isActive !== null) {
      query.isActive = isActive === 'true';
    }

    const categories = await Category.find(query)
      .sort({ [sortBy]: 1 })
      .lean();

    return NextResponse.json({ 
      success: true, 
      categories 
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { success: false, error: 'Error al obtener las categorías' },
      { status: 500 }
    );
  }
}

// POST - Crear nueva categoría
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { name, description, image, isActive = true, sortOrder = 0 } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'El nombre es requerido' },
        { status: 400 }
      );
    }

    // Verificar si ya existe una categoría con el mismo nombre
    const existingCategory = await Category.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } 
    });

    if (existingCategory) {
      return NextResponse.json(
        { success: false, error: 'Ya existe una categoría con este nombre' },
        { status: 400 }
      );
    }


    // Generar slug automáticamente
    let baseSlug = generateSlug(name);
    let slug = baseSlug;
    let counter = 1;
    
    // Asegurar que el slug sea único
    while (true) {
      const existingSlug = await Category.findOne({ slug });
      if (!existingSlug) {
        break;
      }
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const category = new Category({
      name,
      slug,
      description,
      image,
      isActive,
      sortOrder
    });

    await category.save();

    return NextResponse.json({ 
      success: true, 
      category,
      message: 'Categoría creada exitosamente' 
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { success: false, error: 'Error al crear la categoría' },
      { status: 500 }
    );
  }
}
