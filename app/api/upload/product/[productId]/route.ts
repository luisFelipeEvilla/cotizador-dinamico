import { NextRequest, NextResponse } from "next/server";
import { s3Service } from "@/lib/s3";
import {
  validateFile,
  generateUniqueFilename,
  fileToBuffer,
  DEFAULT_IMAGE_OPTIONS,
} from "@/lib/file-utils";
import Product from "@/models/Product";
import connectDB from "@/lib/mongodb";

// POST - Subir imagen de producto
export async function POST(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    await connectDB();
    const productId = params.productId;
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No se proporcionó ningún archivo" },
        { status: 400 }
      );
    }

    // Validar archivo
    const validation = validateFile(file, DEFAULT_IMAGE_OPTIONS);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Convertir archivo a buffer
    const buffer = await fileToBuffer(file);

    // Generar nombre único
    const filename = generateUniqueFilename(file.name);

    // Subir imagen de producto a S3
    const result = await s3Service.uploadProductImage(
      buffer,
      productId,
      filename
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Error al subir imagen" },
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
    console.error("Error uploading product image:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar imagen de producto
export async function DELETE(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    await connectDB();
    const productId = params.productId;
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");

    if (!key) {
      return NextResponse.json(
        { error: "Key de la imagen requerida" },
        { status: 400 }
      );
    }

    // Verificar que la key pertenece al producto
    if (!key.startsWith(`products/${productId}/`)) {
      return NextResponse.json(
        { error: "No autorizado para eliminar esta imagen" },
        { status: 403 }
      );
    }

    const result = await s3Service.deleteFile(key);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Error al eliminar imagen" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Imagen eliminada correctamente",
    });
  } catch (error) {
    console.error("Error deleting product image:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
