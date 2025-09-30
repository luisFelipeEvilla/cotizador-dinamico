"use client";

import { useState, useRef, useCallback } from 'react';
import { useFileUpload } from '@/hooks/use-file-upload';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { X, Upload, Image as ImageIcon, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductImage {
  id: string;
  url: string;
  key: string;
  order: number;
  isMain?: boolean;
}

interface ProductImageUploadProps {
  productId?: string;
  images?: ProductImage[];
  onImagesChange?: (images: ProductImage[]) => void;
  maxImages?: number;
  className?: string;
}

export function ProductImageUpload({
  productId,
  images = [],
  onImagesChange,
  maxImages = 10,
  className
}: ProductImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const {
    uploadState,
    uploadProductImage,
    generatePreview,
    clearPreview,
    reset,
    validateFiles
  } = useFileUpload({
    maxFiles: maxImages - images.length,
    folder: 'products',
    type: 'image',
    onSuccess: (result) => {
      if (result.success && result.url && result.key) {
        const newImage: ProductImage = {
          id: Date.now().toString(),
          url: result.url,
          key: result.key,
          order: images.length, // Orden secuencial
          isMain: images.length === 0 // Primera imagen es principal
        };
        
        onImagesChange?.([...images, newImage]);
        reset();
      }
    },
    onError: (error) => {
      console.error('Error uploading image:', error);
    }
  });

  const handleFileSelect = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const validation = validateFiles(fileArray);
    
    if (!validation.valid) {
      alert(validation.errors.join('\n'));
      return;
    }

    // Subir cada archivo
    for (const file of fileArray) {
      if (productId) {
        await uploadProductImage(file, productId);
      } else {
        // Para productos nuevos, generar vista previa
        const previewUrl = generatePreview(file);
        // Aquí podrías manejar la subida diferida
      }
    }
  }, [productId, uploadProductImage, generatePreview, validateFiles]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files);
    }
  }, [handleFileSelect]);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFileSelect(e.target.files);
    }
  }, [handleFileSelect]);

  const removeImage = useCallback((imageId: string) => {
    const updatedImages = images.filter(img => img.id !== imageId);
    onImagesChange?.(updatedImages);
  }, [images, onImagesChange]);

  const setMainImage = useCallback((imageId: string) => {
    const updatedImages = images.map(img => ({
      ...img,
      isMain: img.id === imageId
    }));
    onImagesChange?.(updatedImages);
  }, [images, onImagesChange]);

  const moveImageUp = useCallback((imageId: string) => {
    const imageIndex = images.findIndex(img => img.id === imageId);
    if (imageIndex > 0) {
      const updatedImages = [...images];
      [updatedImages[imageIndex - 1], updatedImages[imageIndex]] = [updatedImages[imageIndex], updatedImages[imageIndex - 1]];
      
      // Actualizar órdenes
      updatedImages.forEach((img, index) => {
        img.order = index;
      });
      
      onImagesChange?.(updatedImages);
    }
  }, [images, onImagesChange]);

  const moveImageDown = useCallback((imageId: string) => {
    const imageIndex = images.findIndex(img => img.id === imageId);
    if (imageIndex < images.length - 1) {
      const updatedImages = [...images];
      [updatedImages[imageIndex], updatedImages[imageIndex + 1]] = [updatedImages[imageIndex + 1], updatedImages[imageIndex]];
      
      // Actualizar órdenes
      updatedImages.forEach((img, index) => {
        img.order = index;
      });
      
      onImagesChange?.(updatedImages);
    }
  }, [images, onImagesChange]);

  const moveImageToPosition = useCallback((imageId: string, newPosition: number) => {
    const imageIndex = images.findIndex(img => img.id === imageId);
    if (imageIndex !== -1 && newPosition >= 0 && newPosition < images.length) {
      const updatedImages = [...images];
      const [movedImage] = updatedImages.splice(imageIndex, 1);
      updatedImages.splice(newPosition, 0, movedImage);
      
      // Actualizar órdenes
      updatedImages.forEach((img, index) => {
        img.order = index;
      });
      
      onImagesChange?.(updatedImages);
    }
  }, [images, onImagesChange]);

  const canUploadMore = images.length < maxImages;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Upload area */}
      {canUploadMore && (
        <Card
          className={cn(
            "border-2 border-dashed transition-colors cursor-pointer",
            dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25",
            uploadState.uploading && "opacity-50 pointer-events-none"
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <CardContent className="flex flex-col items-center justify-center p-8 text-center">
            {uploadState.uploading ? (
              <div className="space-y-4 w-full max-w-xs">
                <Upload className="h-8 w-8 mx-auto text-primary animate-pulse" />
                <div className="space-y-2">
                  <p className="text-sm font-medium">Subiendo imagen...</p>
                  <Progress value={uploadState.progress} className="w-full" />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-full bg-primary/10 p-3">
                  <ImageIcon className="h-6 w-6 text-primary" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    Arrastra imágenes aquí o haz clic para seleccionar
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PNG, JPG, WEBP hasta 5MB cada una
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {images.length}/{maxImages} imágenes
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Error display */}
      {uploadState.error && (
        <Alert variant="destructive">
          <AlertDescription>{uploadState.error}</AlertDescription>
        </Alert>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Images grid */}
      {images.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Galería de imágenes</h4>
            <Badge variant="secondary">{images.length}/{maxImages}</Badge>
          </div>
          
          <div className="space-y-2">
            {images
              .sort((a, b) => a.order - b.order)
              .map((image, index) => (
              <Card key={image.id} className="relative group">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    {/* Drag handle */}
                    <div className="flex flex-col gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => moveImageUp(image.id)}
                        disabled={index === 0}
                        className="h-6 w-6 p-0"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </Button>
                      <div className="flex items-center justify-center w-6 h-6 text-xs text-muted-foreground">
                        {index + 1}
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => moveImageDown(image.id)}
                        disabled={index === images.length - 1}
                        className="h-6 w-6 p-0"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </Button>
                    </div>

                    {/* Image preview */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={image.url}
                        alt={`Product image ${image.id}`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Image info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {image.isMain && (
                          <Badge variant="default" className="text-xs">
                            Principal
                          </Badge>
                        )}
                        <span className="text-sm text-muted-foreground">
                          Posición {index + 1}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {image.key.split('/').pop()}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {!image.isMain && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setMainImage(image.id)}
                          className="text-xs"
                        >
                          Hacer principal
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removeImage(image.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Preview for new products */}
      {uploadState.previewUrl && !productId && (
        <Card className="overflow-hidden">
          <div className="aspect-video relative">
            <img
              src={uploadState.previewUrl}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            <Button
              size="sm"
              variant="destructive"
              className="absolute top-2 right-2 h-8 w-8 p-0"
              onClick={clearPreview}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
