import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';

// GET - Obtener todos los productos
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const isActive = searchParams.get('isActive');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const query: any = {};
    
    if (category) {
      // Buscar por nombre de categoría (como se almacena actualmente)
      query.category = category;
    }
    if (isActive !== null) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } }
      ];
    }

    // Construir el objeto de ordenamiento
    let sortObj: any = {};
    
    switch (sortBy) {
      case 'name':
        sortObj.name = sortOrder === 'desc' ? -1 : 1;
        break;
      case 'price':
        // Para ordenar por precio, necesitamos usar una agregación
        // ya que el precio está en las variantes
        break;
      case 'createdAt':
      default:
        sortObj.createdAt = sortOrder === 'desc' ? -1 : 1;
        break;
    }

    const skip = (page - 1) * limit;
    
    let products, total;
    
    if (sortBy === 'price') {
      // Usar agregación para ordenar por precio mínimo
      const pipeline = [
        { $match: query },
        {
          $addFields: {
            minPrice: { $min: '$variants.price' }
          }
        },
        {
          $sort: { minPrice: sortOrder === 'desc' ? -1 : 1 }
        },
        {
          $project: {
            minPrice: 0 // Remover el campo temporal
          }
        }
      ];
      
      const [productsResult, totalResult] = await Promise.all([
        Product.aggregate([
          ...pipeline,
          { $skip: skip },
          { $limit: limit }
        ]),
        Product.aggregate([
          ...pipeline,
          { $count: 'total' }
        ])
      ]);
      
      products = productsResult;
      total = totalResult[0]?.total || 0;
    } else {
      // Ordenamiento normal para otros campos
      [products, total] = await Promise.all([
        Product.find(query)
          .sort(sortObj)
          .skip(skip)
          .limit(limit)
          .lean(),
        Product.countDocuments(query)
      ]);
    }

    return NextResponse.json({
      products,
      totalProducts: total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Error al obtener los productos' },
      { status: 500 }
    );
  }
}

// POST - Crear un nuevo producto
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    
    // Validar que al menos haya una variante
    if (!body.variants || body.variants.length === 0) {
      return NextResponse.json(
        { error: 'El producto debe tener al menos una variante' },
        { status: 400 }
      );
    }

    const product = new Product(body);
    await product.save();

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error('Error creating product:', error);
    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'Ya existe un producto con este SKU' },
        { status: 400 }
      );
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err: any) => err.message);
      return NextResponse.json(
        { error: 'Error de validación', details: errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Error al crear el producto' },
      { status: 500 }
    );
  }
}
