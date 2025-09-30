import { Badge } from "@/components/ui/badge";

interface ProductInfoProps {
  description?: string;
  tags?: string[];
  availability: string;
  category: string;
}

export function ProductInfo({ 
  description, 
  tags, 
  availability, 
  category 
}: ProductInfoProps) {
  return (
    <div className="pt-4 border-t border-gray-200 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <span className="text-xs text-gray-500 block mb-1">Disponibilidad</span>
          <p className="font-semibold text-gray-900 text-sm">
            {availability}
          </p>
        </div>
        <div>
          <span className="text-xs text-gray-500 block mb-1">Categoría</span>
          <p className="font-semibold text-gray-900 text-sm">
            {category}
          </p>
        </div>
      </div>

      {tags && tags.length > 0 && (
        <div>
          <span className="text-xs text-gray-500 block mb-2">
            Etiquetas
          </span>
          <div className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs px-2 py-0.5">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {description && (
        <div>
          <span className="text-xs text-gray-500 block mb-2">Descripción</span>
          <p className="text-gray-600 leading-relaxed text-sm">
            {description}
          </p>
        </div>
      )}
    </div>
  );
}
