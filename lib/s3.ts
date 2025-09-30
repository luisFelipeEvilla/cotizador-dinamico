import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { AWS_S3_IMAGES_FOLDER } from "./config";

// Configuración del cliente S3
const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

// Configuración del bucket
const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME!;

// Tipos para las operaciones
export interface UploadResult {
  success: boolean;
  url?: string;
  key?: string;
  error?: string;
}

export interface DeleteResult {
  success: boolean;
  error?: string;
}

export interface PresignedUrlResult {
  success: boolean;
  url?: string;
  error?: string;
}

// Clase principal para operaciones S3
export class S3Service {
  private client: S3Client;
  private bucketName: string;

  constructor() {
    this.client = s3Client;
    this.bucketName = BUCKET_NAME;
  }

  /**
   * Subir un archivo a S3
   */
  async uploadFile(
    file: Buffer | Uint8Array | string,
    key: string,
    contentType: string,
    metadata?: Record<string, string>
  ): Promise<UploadResult> {
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file,
        ContentType: contentType,
        Metadata: metadata,
      });

      await this.client.send(command);

      const url = `https://${this.bucketName}.s3.${
        process.env.AWS_REGION || "us-east-1"
      }.amazonaws.com/${AWS_S3_IMAGES_FOLDER}/${key}`;

      return {
        success: true,
        url,
        key,
      };
    } catch (error) {
      console.error("Error uploading file to S3:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Subir imagen con optimizaciones
   */
  async uploadImage(
    file: Buffer | Uint8Array | string,
    folder: string,
    filename: string,
    metadata?: Record<string, string>
  ): Promise<UploadResult> {
    const timestamp = Date.now();
    const key = `${folder}/${timestamp}-${filename}`;

    return this.uploadFile(file, key, "image/jpeg", {
      ...metadata,
      "uploaded-at": new Date().toISOString(),
    });
  }

  /**
   * Subir imagen de producto
   */
  async uploadProductImage(
    file: Buffer | Uint8Array | string,
    productId: string,
    filename: string,
    variant?: string
  ): Promise<UploadResult> {
    const folder = variant
      ? `products/${productId}/${variant}`
      : `products/${productId}`;
    return this.uploadImage(file, folder, filename, {
      "product-id": productId,
      "image-type": variant || "main",
    });
  }

  /**
   * Subir avatar de usuario
   */
  async uploadUserAvatar(
    file: Buffer | Uint8Array | string,
    userId: string,
    filename: string
  ): Promise<UploadResult> {
    return this.uploadImage(file, `users/${userId}`, filename, {
      "user-id": userId,
      "image-type": "avatar",
    });
  }

  /**
   * Eliminar archivo de S3
   */
  async deleteFile(key: string): Promise<DeleteResult> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      await this.client.send(command);

      return {
        success: true,
      };
    } catch (error) {
      console.error("Error deleting file from S3:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Generar URL firmada para acceso temporal
   */
  async getPresignedUrl(
    key: string,
    expiresIn: number = 3600
  ): Promise<PresignedUrlResult> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      const url = await getSignedUrl(this.client, command, { expiresIn });

      return {
        success: true,
        url,
      };
    } catch (error) {
      console.error("Error generating presigned URL:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Generar URL pública (para archivos públicos)
   */
  getPublicUrl(key: string): string {
    return `https://${this.bucketName}.s3.${
      process.env.AWS_REGION || "us-east-1"
    }.amazonaws.com/${key}`;
  }

  /**
   * Extraer key de una URL S3
   */
  extractKeyFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      return pathname.startsWith("/") ? pathname.slice(1) : pathname;
    } catch {
      return null;
    }
  }

  /**
   * Eliminar archivo por URL
   */
  async deleteFileByUrl(url: string): Promise<DeleteResult> {
    const key = this.extractKeyFromUrl(url);
    if (!key) {
      return {
        success: false,
        error: "Invalid URL format",
      };
    }
    return this.deleteFile(key);
  }
}

// Instancia singleton del servicio
export const s3Service = new S3Service();

// Funciones de utilidad para uso directo
export const uploadToS3 = s3Service.uploadFile.bind(s3Service);
export const uploadImageToS3 = s3Service.uploadImage.bind(s3Service);
export const uploadProductImageToS3 =
  s3Service.uploadProductImage.bind(s3Service);
export const uploadUserAvatarToS3 = s3Service.uploadUserAvatar.bind(s3Service);
export const deleteFromS3 = s3Service.deleteFile.bind(s3Service);
export const deleteFromS3ByUrl = s3Service.deleteFileByUrl.bind(s3Service);
export const getS3PresignedUrl = s3Service.getPresignedUrl.bind(s3Service);
export const getS3PublicUrl = s3Service.getPublicUrl.bind(s3Service);
