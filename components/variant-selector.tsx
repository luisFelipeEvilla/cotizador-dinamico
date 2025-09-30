import { Badge } from "@/components/ui/badge";
import { ProductVariant } from "@/lib/types";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariant: number;
  onVariantSelect: (index: number) => void;
}

export function VariantSelector({ 
  variants, 
  selectedVariant, 
  onVariantSelect 
}: VariantSelectorProps) {
  if (variants.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold text-gray-900">Opciones disponibles</h3>
      <div className="grid grid-cols-2 gap-2">
        {variants.map((variant, index) => {
          const variantIndex = variants.findIndex((v) => v === variant);
          const isSelected = selectedVariant === variantIndex;
          
          return (
            <button
              key={index}
              onClick={() => onVariantSelect(variantIndex)}
              className={`p-3 border-2 rounded-lg transition-all duration-200 ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-sm'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1">
                  {variant.size && (
                    <Badge variant="secondary" className="text-xs px-2 py-0.5">
                      {variant.size}
                    </Badge>
                  )}
                  {variant.color && (
                    <Badge variant="outline" className="text-xs px-2 py-0.5">
                      {variant.color}
                    </Badge>
                  )}
                </div>
                <span className="text-base font-bold text-gray-900">
                  ${variant.price.toFixed(2)}
                </span>
              </div>
              <div className="text-xs text-gray-500 text-center">
                {variant.stock} disponibles
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
