interface ProductPriceProps {
  currentPrice: number;
  minPrice: number;
  maxPrice: number;
}

export function ProductPrice({ currentPrice, minPrice, maxPrice }: ProductPriceProps) {
  const hasPriceRange = minPrice !== maxPrice;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-bold text-gray-900">
          ${currentPrice.toFixed(2)}
        </span>
        {hasPriceRange && (
          <span className="text-lg text-gray-400 line-through">
            ${maxPrice.toFixed(2)}
          </span>
        )}
      </div>
      {hasPriceRange && (
        <p className="text-sm text-gray-600">
          Precio desde ${minPrice.toFixed(2)} hasta ${maxPrice.toFixed(2)}
        </p>
      )}
    </div>
  );
}
