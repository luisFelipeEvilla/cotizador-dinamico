import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Category, { generateSlug } from '@/models/Category';
import Product from '@/models/Product';

// GET - Obtener categoría por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const category = await Category.findById(id);

    if (!category) {
      return NextResponse.json(
        { success: false, error: 'Categoría no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      category 
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json(
      { success: false, error: 'Error al obtener la categoría' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar categoría
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const { name, description, image, isActive, sortOrder } = body;

    const category = await Category.findById(id);

    if (!category) {
      return NextResponse.json(
        { success: false, error: 'Categoría no encontrada' },
        { status: 404 }
      );
    }

    // Verificar si ya existe otra categoría con el mismo nombre
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: id }
      });

      if (existingCategory) {
        return NextResponse.json(
          { success: false, error: 'Ya existe una categoría con este nombre' },
          { status: 400 }
        );
      }
    }

    // Actualizar campos
    if (name !== undefined) {
      category.name = name;
      // Regenerar slug si cambió el nombre
      let baseSlug = generateSlug(name);
      let slug = baseSlug;
      let counter = 1;
      
      // Asegurar que el slug sea único
      while (true) {
        const existingSlug = await Category.findOne({ 
          slug,
          _id: { $ne: id }
        });
        if (!existingSlug) {
          break;
        }
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
      
      category.slug = slug;
    }
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (isActive !== undefined) category.isActive = isActive;
    if (sortOrder !== undefined) category.sortOrder = sortOrder;

    await category.save();

    return NextResponse.json({ 
      success: true, 
      category,
      message: 'Categoría actualizada exitosamente' 
    });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { success: false, error: 'Error al actualizar la categoría' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar categoría
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const category = await Category.findById(id);

    if (!category) {
      return NextResponse.json(
        { success: false, error: 'Categoría no encontrada' },
        { status: 404 }
      );
    }

    // Verificar si hay productos asociados a esta categoría
    const productsCount = await Product.countDocuments({ category: category.name });

    if (productsCount > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `No se puede eliminar la categoría porque tiene ${productsCount} producto(s) asociado(s)` 
        },
        { status: 400 }
      );
    }

    await Category.findByIdAndDelete(id);

    return NextResponse.json({ 
      success: true,
      message: 'Categoría eliminada exitosamente' 
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { success: false, error: 'Error al eliminar la categoría' },
      { status: 500 }
    );
  }
}
