import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import { uploadToS3 } from '@/lib/s3';
import CompanyConfig from '@/models/CompanyConfig';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('logo') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó archivo de logo' },
        { status: 400 }
      );
    }

    // Validar tipo de archivo
    const allowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Tipo de archivo no válido. Solo se permiten: JPEG, PNG, SVG, WebP' },
        { status: 400 }
      );
    }

    // Validar tamaño (máximo 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'El archivo es demasiado grande. Máximo 5MB' },
        { status: 400 }
      );
    }

    // Generar nombre único para el archivo
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop();
    const fileName = `company-logo-${timestamp}.${fileExtension}`;

    // Convertir File a Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Subir a S3
    const uploadResult = await uploadToS3({
      buffer,
      fileName,
      contentType: file.type,
      folder: 'company-logos',
    });

    if (!uploadResult.success) {
      return NextResponse.json(
        { error: 'Error al subir el archivo' },
        { status: 500 }
      );
    }

    // Actualizar configuración de empresa con la nueva URL del logo
    await connectDB();
    
    let config = await CompanyConfig.findOne({ isActive: true });
    
    if (config) {
      config.logoUrl = uploadResult.url;
      config.logoAlt = `Logo de ${config.companyName}`;
      await config.save();
    } else {
      // Si no hay configuración, crear una nueva
      config = new CompanyConfig({
        companyName: 'ZEROQ',
        logoUrl: uploadResult.url,
        logoAlt: 'Logo de ZEROQ',
        isActive: true,
      });
      await config.save();
    }

    return NextResponse.json({
      success: true,
      url: uploadResult.url,
      message: 'Logo actualizado correctamente',
    });
  } catch (error) {
    console.error('Error uploading company logo:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
