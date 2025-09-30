"use client";

import { useState } from "react";
import { X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface FilterSidebarProps {
  categories: any[];
  categoriesLoading: boolean;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  categoryFilter: string;
  setCategoryFilter: (value: string) => void;
  sortBy: string;
  setSortBy: (value: string) => void;
  priceRange: [number, number];
  setPriceRange: (value: [number, number]) => void;
  minPrice: number;
  maxPrice: number;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  isOpen: boolean;
  onClose: () => void;
}

const sortOptions = [
  { value: "newest", label: "Más recientes" },
  { value: "name-asc", label: "Nombre A-Z" },
  { value: "name-desc", label: "Nombre Z-A" },
  { value: "price-asc", label: "Precio: Menor a Mayor" },
  { value: "price-desc", label: "Precio: Mayor a Menor" },
];

export function FilterSidebar({
  categories,
  categoriesLoading,
  searchTerm,
  setSearchTerm,
  categoryFilter,
  setCategoryFilter,
  sortBy,
  setSortBy,
  priceRange,
  setPriceRange,
  minPrice,
  maxPrice,
  onClearFilters,
  hasActiveFilters,
  isOpen,
  onClose,
}: FilterSidebarProps) {
  const [expandedSections, setExpandedSections] = useState({
    search: true,
    category: true,
    price: true,
    sort: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handlePriceChange = (value: number[]) => {
    setPriceRange([value[0], value[1]]);
  };

  const sidebarContent = (
    <div className="space-y-4 border-r border-gray-200 h-screen sticky top-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-2">
        <h2 className="text-lg font-semibold">Filtros</h2>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={onClearFilters}
              className="text-xs"
            >
              Limpiar todo
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="md:hidden"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Categorías */}
      <Collapsible
        open={expandedSections.category}
        onOpenChange={() => toggleSection("category")}
      >
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-2 cursor-pointer hover:bg-gray-50">
            <CardTitle className="text-sm flex items-center justify-between">
              Categorías
              {expandedSections.category ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="space-y-2 max-h-60 overflow-y-auto">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="all-categories"
                  checked={categoryFilter === "all"}
                  onCheckedChange={() => setCategoryFilter("all")}
                />
                <Label
                  htmlFor="all-categories"
                  className="text-sm font-normal cursor-pointer"
                >
                  Todas las categorías
                </Label>
              </div>

              {categoriesLoading ? (
                <div className="text-sm text-muted-foreground">
                  Cargando categorías...
                </div>
              ) : (
                categories.map((category: any) => (
                  <div
                    key={category.slug}
                    className="flex items-center space-x-2"
                  >
                    <Checkbox
                      id={category.slug}
                      checked={categoryFilter === category.name}
                      onCheckedChange={() => setCategoryFilter(category.name)}
                    />
                    <Label
                      htmlFor={category.slug}
                      className="text-sm font-normal cursor-pointer flex-1"
                    >
                      {category.name}
                    </Label>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>

      {/* Rango de Precios */}
      <Collapsible
        open={expandedSections.price}
        onOpenChange={() => toggleSection("price")}
      >
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-2 cursor-pointer hover:bg-gray-50">
            <CardTitle className="text-sm flex items-center justify-between">
              Rango de Precios
              {expandedSections.price ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            <div className="space-y-2">
              <Slider
                value={priceRange}
                onValueChange={handlePriceChange}
                max={maxPrice}
                min={minPrice}
                step={1}
                className="w-full"
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>${minPrice}</span>
                <span>${maxPrice}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1">
                <Label
                  htmlFor="min-price"
                  className="text-xs text-muted-foreground"
                >
                  Mínimo
                </Label>
                <Input
                  id="min-price"
                  type="number"
                  value={priceRange[0]}
                  onChange={(e) =>
                    setPriceRange([Number(e.target.value), priceRange[1]])
                  }
                  min={minPrice}
                  max={maxPrice}
                  className="text-sm"
                />
              </div>
              <div className="flex-1">
                <Label
                  htmlFor="max-price"
                  className="text-xs text-muted-foreground"
                >
                  Máximo
                </Label>
                <Input
                  id="max-price"
                  type="number"
                  value={priceRange[1]}
                  onChange={(e) =>
                    setPriceRange([priceRange[0], Number(e.target.value)])
                  }
                  min={minPrice}
                  max={maxPrice}
                  className="text-sm"
                />
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>

      {/* Ordenamiento */}
      <Collapsible
        open={expandedSections.sort}
        onOpenChange={() => toggleSection("sort")}
      >
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-2 cursor-pointer hover:bg-gray-50">
            <CardTitle className="text-sm flex items-center justify-between">
              Ordenar por
              {expandedSections.sort ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {sortOptions.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={option.value}
                    checked={sortBy === option.value}
                    onCheckedChange={() => setSortBy(option.value)}
                  />
                  <Label
                    htmlFor={option.value}
                    className="text-sm font-normal cursor-pointer flex-1"
                  >
                    {option.label}
                  </Label>
                </div>
              ))}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-80 flex-shrink-0">{sidebarContent}</div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={onClose} />
          <div className="fixed left-0 top-0 h-full w-80 bg-white shadow-xl overflow-y-auto">
            <div className="p-4">{sidebarContent}</div>
          </div>
        </div>
      )}
    </>
  );
}
