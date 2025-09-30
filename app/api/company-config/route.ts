import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import CompanyConfig from '@/models/CompanyConfig';
import { CompanyConfig as CompanyConfigType } from '@/lib/types';

// GET - Obtener configuración de empresa
export async function GET() {
  try {
    await connectDB();
    
    const config = await CompanyConfig.findOne({ isActive: true });
    
    if (!config) {
      // Si no hay configuración, devolver valores por defecto
      return NextResponse.json({
        companyName: 'ZEROQ',
        logoUrl: '/logo-zeroq.svg',
        logoAlt: 'ZEROQ Logo',
        primaryColor: '#1e40af',
        secondaryColor: '#64748b',
        tagline: 'skip the line',
        isActive: true,
      });
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error fetching company config:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// POST - Crear o actualizar configuración de empresa
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    await connectDB();
    
    const body = await request.json();
    const {
      companyName,
      logoUrl,
      logoAlt,
      primaryColor,
      secondaryColor,
      tagline,
      contactEmail,
      contactPhone,
      address,
    } = body;

    // Validar datos requeridos
    if (!companyName) {
      return NextResponse.json(
        { error: 'El nombre de la empresa es requerido' },
        { status: 400 }
      );
    }

    // Buscar configuración existente
    let config = await CompanyConfig.findOne({ isActive: true });

    if (config) {
      // Actualizar configuración existente
      config.companyName = companyName;
      config.logoUrl = logoUrl;
      config.logoAlt = logoAlt || 'Company Logo';
      config.primaryColor = primaryColor || '#1e40af';
      config.secondaryColor = secondaryColor || '#64748b';
      config.tagline = tagline;
      config.contactEmail = contactEmail;
      config.contactPhone = contactPhone;
      config.address = address;
      
      await config.save();
    } else {
      // Crear nueva configuración
      config = new CompanyConfig({
        companyName,
        logoUrl,
        logoAlt: logoAlt || 'Company Logo',
        primaryColor: primaryColor || '#1e40af',
        secondaryColor: secondaryColor || '#64748b',
        tagline,
        contactEmail,
        contactPhone,
        address,
        isActive: true,
      });
      
      await config.save();
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error saving company config:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar configuración de empresa
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    await connectDB();
    
    const body = await request.json();
    const {
      companyName,
      logoUrl,
      logoAlt,
      primaryColor,
      secondaryColor,
      tagline,
      contactEmail,
      contactPhone,
      address,
    } = body;

    // Buscar configuración existente
    const config = await CompanyConfig.findOne({ isActive: true });

    if (!config) {
      return NextResponse.json(
        { error: 'No se encontró configuración de empresa' },
        { status: 404 }
      );
    }

    // Actualizar solo los campos proporcionados
    if (companyName !== undefined) config.companyName = companyName;
    if (logoUrl !== undefined) config.logoUrl = logoUrl;
    if (logoAlt !== undefined) config.logoAlt = logoAlt;
    if (primaryColor !== undefined) config.primaryColor = primaryColor;
    if (secondaryColor !== undefined) config.secondaryColor = secondaryColor;
    if (tagline !== undefined) config.tagline = tagline;
    if (contactEmail !== undefined) config.contactEmail = contactEmail;
    if (contactPhone !== undefined) config.contactPhone = contactPhone;
    if (address !== undefined) config.address = address;
    
    await config.save();

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error updating company config:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
