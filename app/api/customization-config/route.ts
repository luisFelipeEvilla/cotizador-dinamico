import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import ProductCustomizationConfig from '@/models/ProductCustomizationConfig';
import { productCustomizationConfigSchema } from '@/lib/schemas';

// GET /api/customization-config - Obtener todas las configuraciones de personalización
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    await connectDB();
    
    const configs = await ProductCustomizationConfig.find()
      .populate('productId', 'name sku')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(configs);
  } catch (error) {
    console.error('Error fetching customization configs:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// POST /api/customization-config - Crear nueva configuración de personalización
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = productCustomizationConfigSchema.parse(body);

    await connectDB();
    
    // Verificar que el producto existe
    const Product = (await import('@/models/Product')).default;
    const product = await Product.findById(validatedData.productId);
    if (!product) {
      return NextResponse.json(
        { error: 'Producto no encontrado' },
        { status: 404 }
      );
    }

    // Verificar que no existe ya una configuración para este producto
    const existingConfig = await ProductCustomizationConfig.findOne({ 
      productId: validatedData.productId 
    });
    if (existingConfig) {
      return NextResponse.json(
        { error: 'Ya existe una configuración de personalización para este producto' },
        { status: 400 }
      );
    }

    const config = new ProductCustomizationConfig(validatedData);
    await config.save();

    return NextResponse.json(config, { status: 201 });
  } catch (error) {
    console.error('Error creating customization config:', error);
    
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json(
        { error: 'Datos de validación incorrectos' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
