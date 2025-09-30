import { Badge } from "@/components/ui/badge";

interface ProductHeaderProps {
  name: string;
  sku: string;
  category: string;
  brand?: string;
  categoryLabel: string;
}

export function ProductHeader({ 
  name, 
  sku, 
  category, 
  brand, 
  categoryLabel 
}: ProductHeaderProps) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="secondary" className="px-2 py-1 text-xs font-medium">
          {categoryLabel}
        </Badge>
        {brand && (
          <Badge variant="outline" className="px-2 py-1 text-xs font-medium">
            {brand}
          </Badge>
        )}
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2 leading-tight">
        {name}
      </h1>
      <p className="text-gray-500 text-sm">SKU: {sku}</p>
    </div>
  );
}
