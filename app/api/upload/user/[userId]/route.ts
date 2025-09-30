import { NextRequest, NextResponse } from 'next/server';
import { s3Service } from '@/lib/s3';
import { validateFile, generateUniqueFilename, fileToBuffer, DEFAULT_IMAGE_OPTIONS } from '@/lib/file-utils';

// POST - Subir avatar de usuario
export async function POST(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const userId = params.userId;
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó ningún archivo' },
        { status: 400 }
      );
    }

    // Validar archivo
    const validation = validateFile(file, DEFAULT_IMAGE_OPTIONS);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Convertir archivo a buffer
    const buffer = await fileToBuffer(file);
    
    // Generar nombre único
    const filename = generateUniqueFilename(file.name, 'avatar');
    
    // Subir avatar de usuario a S3
    const result = await s3Service.uploadUserAvatar(
      buffer,
      userId,
      filename
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Error al subir avatar' },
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
    console.error('Error uploading user avatar:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar avatar de usuario
export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const userId = params.userId;
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (!key) {
      return NextResponse.json(
        { error: 'Key del avatar requerida' },
        { status: 400 }
      );
    }

    // Verificar que la key pertenece al usuario
    if (!key.startsWith(`users/${userId}/`)) {
      return NextResponse.json(
        { error: 'No autorizado para eliminar este avatar' },
        { status: 403 }
      );
    }

    const result = await s3Service.deleteFile(key);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Error al eliminar avatar' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Avatar eliminado correctamente',
    });

  } catch (error) {
    console.error('Error deleting user avatar:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
