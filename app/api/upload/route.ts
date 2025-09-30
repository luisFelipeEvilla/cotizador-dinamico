import { NextRequest, NextResponse } from 'next/server';
import { s3Service } from '@/lib/s3';
import { validateFile, generateUniqueFilename, fileToBuffer, DEFAULT_IMAGE_OPTIONS } from '@/lib/file-utils';

// Configuración para multer (si decides usarlo)
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

// POST - Subir archivo a S3
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string || 'uploads';
    const type = formData.get('type') as string || 'image';

    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó ningún archivo' },
        { status: 400 }
      );
    }

    // Validar archivo
    const validationOptions = type === 'image' ? DEFAULT_IMAGE_OPTIONS : {
      maxSize: 10 * 1024 * 1024, // 10MB para otros tipos
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
      allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.pdf'],
    };

    const validation = validateFile(file, validationOptions);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Convertir archivo a buffer
    const buffer = await fileToBuffer(file);
    
    // Generar nombre único
    const filename = generateUniqueFilename(file.name);
    
    // Subir a S3
    const result = await s3Service.uploadImage(
      buffer,
      folder,
      filename,
      {
        'original-name': file.name,
        'content-type': file.type,
        'upload-type': type,
      }
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Error al subir archivo' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      url: result.url,
      key: result.key,
      filename: file.name,
      size: file.size,
      type: file.type,
    });

  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// GET - Obtener URL firmada para subida directa
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filename = searchParams.get('filename');
    const folder = searchParams.get('folder') || 'uploads';
    const contentType = searchParams.get('contentType') || 'image/jpeg';

    if (!filename) {
      return NextResponse.json(
        { error: 'Nombre de archivo requerido' },
        { status: 400 }
      );
    }

    const uniqueFilename = generateUniqueFilename(filename);
    const key = `${folder}/${uniqueFilename}`;

    // Generar URL firmada para subida directa
    const presignedUrl = await s3Service.getPresignedUrl(key, 3600); // 1 hora

    if (!presignedUrl.success) {
      return NextResponse.json(
        { error: presignedUrl.error || 'Error al generar URL' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      uploadUrl: presignedUrl.url,
      key,
      publicUrl: s3Service.getPublicUrl(key),
    });

  } catch (error) {
    console.error('Error generating presigned URL:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
