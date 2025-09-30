"use client";

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductImage {
  id: string;
  url: string;
  key: string;
  order: number;
  isMain?: boolean;
}

interface ProductImageGalleryProps {
  images: ProductImage[];
  className?: string;
  showVariants?: boolean;
  maxThumbnails?: number;
}

export function ProductImageGallery({
  images,
  className,
  showVariants = true,
  maxThumbnails = 6
}: ProductImageGalleryProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!images || images.length === 0) {
    return (
      <Card className={cn("aspect-square", className)}>
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center text-muted-foreground">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              <span className="text-2xl">📷</span>
            </div>
            <p>No hay imágenes disponibles</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Ordenar imágenes por el campo order
  const sortedImages = [...images].sort((a, b) => a.order - b.order);
  const mainImage = sortedImages.find(img => img.isMain) || sortedImages[0];
  const otherImages = sortedImages.filter(img => img.id !== mainImage.id);
  const visibleThumbnails = otherImages.slice(0, maxThumbnails - 1);

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % sortedImages.length);
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + sortedImages.length) % sortedImages.length);
  };

  const openModal = (index: number) => {
    setSelectedImageIndex(index);
    setIsModalOpen(true);
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Imagen principal */}
      <Card className="aspect-square overflow-hidden">
        <CardContent className="p-0 h-full">
          <div className="relative h-full group">
            <img
              src={mainImage.url}
              alt={`Product image ${mainImage.id}`}
              className="w-full h-full object-cover cursor-pointer"
              onClick={() => openModal(0)}
            />
            
            {/* Overlay con zoom */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <Button
                size="sm"
                variant="secondary"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => openModal(0)}
              >
                <ZoomIn className="h-4 w-4 mr-2" />
                Ver más grande
              </Button>
            </div>

            {/* Badges */}
            <div className="absolute top-2 left-2 space-y-1">
              {mainImage.isMain && (
                <Badge variant="default">Principal</Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Miniaturas */}
      {visibleThumbnails.length > 0 && (
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {visibleThumbnails.map((image, index) => (
            <Card key={image.id} className="aspect-square overflow-hidden cursor-pointer group">
              <CardContent className="p-0 h-full">
                <div className="relative h-full">
                  <img
                    src={image.url}
                    alt={`Product image ${image.id}`}
                    className="w-full h-full object-cover"
                    onClick={() => openModal(index + 1)}
                  />
                  
                  {/* Overlay hover */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  
                </div>
              </CardContent>
            </Card>
          ))}
          
          {/* Mostrar más si hay más imágenes */}
          {otherImages.length > visibleThumbnails.length && (
            <Card className="aspect-square overflow-hidden cursor-pointer group">
              <CardContent className="p-0 h-full">
                <div 
                  className="relative h-full bg-muted flex items-center justify-center"
                  onClick={() => openModal(0)}
                >
                  <div className="text-center">
                    <div className="text-2xl mb-1">+{otherImages.length - visibleThumbnails.length}</div>
                    <div className="text-xs text-muted-foreground">más</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Modal de imagen completa */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="flex items-center justify-between">
              <span>Galería de Imágenes</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsModalOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          <div className="relative px-6 pb-6">
            {/* Imagen principal del modal */}
            <div className="relative aspect-video mb-4">
              <img
                src={sortedImages[selectedImageIndex]?.url}
                alt={`Product image ${selectedImageIndex + 1}`}
                className="w-full h-full object-contain rounded-lg"
              />
              
              {/* Navegación */}
              {sortedImages.length > 1 && (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute left-2 top-1/2 -translate-y-1/2"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                    onClick={nextImage}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>

            {/* Información de la imagen */}
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2">
                {sortedImages[selectedImageIndex]?.isMain && (
                  <Badge variant="default">Principal</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Imagen {selectedImageIndex + 1} de {sortedImages.length}
              </p>
            </div>

            {/* Miniaturas del modal */}
            {sortedImages.length > 1 && (
              <div className="flex justify-center gap-2 mt-4 overflow-x-auto">
                {sortedImages.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImageIndex(index)}
                    className={cn(
                      "flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors",
                      index === selectedImageIndex 
                        ? "border-primary" 
                        : "border-transparent hover:border-muted-foreground"
                    )}
                  >
                    <img
                      src={image.url}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
