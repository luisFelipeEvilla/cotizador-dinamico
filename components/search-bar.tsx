"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { useProductsQuery } from "@/hooks/use-products-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CLOUD_FRONT_DOMAIN } from "@/lib/config";

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  showResults?: boolean;
  maxResults?: number;
}

export function SearchBar({ 
  className, 
  placeholder = "Buscar productos...",
  showResults = true,
  maxResults = 5
}: SearchBarProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [inputValue, setInputValue] = useState("");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce search term to avoid too many API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Query products with search term
  const { data: searchResults, isLoading } = useProductsQuery({
    search: debouncedSearchTerm,
    status: "true", // Only active products
    limit: maxResults,
  });

  const products = searchResults?.products || [];

  // Handle search input change
  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
    setSearchTerm(value);
    if (value.length > 0) {
      setOpen(true);
    }
  }, []);

  // Handle search submission
  const handleSearch = useCallback((term: string) => {
    if (term.trim()) {
      router.push(`/products?search=${encodeURIComponent(term.trim())}`);
      setOpen(false);
      setInputValue("");
      setSearchTerm("");
    }
  }, [router]);

  // Handle Enter key press
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch(inputValue);
    } else if (e.key === "Escape") {
      setOpen(false);
      setInputValue("");
      setSearchTerm("");
    }
  }, [inputValue, handleSearch]);

  // Handle product selection
  const handleProductSelect = useCallback((productId: string) => {
    router.push(`/products/${productId}`);
    setOpen(false);
    setInputValue("");
    setSearchTerm("");
  }, [router]);

  // Clear search
  const clearSearch = useCallback(() => {
    setInputValue("");
    setSearchTerm("");
    setOpen(false);
    inputRef.current?.focus();
  }, []);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={cn("relative w-full max-w-lg", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="pl-10 pr-10"
            />
            {inputValue && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 p-0 hover:bg-transparent"
                onClick={clearSearch}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        </PopoverTrigger>
        
        {showResults && open && (
          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
            <Command>
              <CommandList>
                {isLoading ? (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    Buscando...
                  </div>
                ) : products.length > 0 ? (
                  <>
                    <CommandGroup heading="Productos">
                      {products.map((product) => (
                        <CommandItem
                          key={product._id}
                          value={product.name}
                          onSelect={() => handleProductSelect(product._id)}
                          className="cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            {product.images && product.images.length > 0 ? (
                              <img
                                src={`${CLOUD_FRONT_DOMAIN}/${(product.images[0] as any).key}`}
                                alt={product.name}
                                className="h-8 w-8 rounded object-cover"
                              />
                            ) : (
                              <div className="h-8 w-8 rounded bg-muted" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {product.name}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {product.description}
                              </p>
                            </div>
                            {product.variants && product.variants.length > 0 && (
                              <p className="text-sm font-medium text-primary">
                                ${Math.min(...product.variants.map(v => v.price)).toFixed(2)}
                              </p>
                            )}
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                    {debouncedSearchTerm && (
                      <CommandItem
                        onSelect={() => handleSearch(debouncedSearchTerm)}
                        className="cursor-pointer border-t"
                      >
                        <Search className="mr-2 h-4 w-4" />
                        Buscar "{debouncedSearchTerm}" en todos los productos
                      </CommandItem>
                    )}
                  </>
                ) : debouncedSearchTerm.length > 2 ? (
                  <CommandEmpty>
                    <div className="p-4 text-center">
                      <p className="text-sm text-muted-foreground mb-2">
                        No se encontraron productos para "{debouncedSearchTerm}"
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSearch(debouncedSearchTerm)}
                      >
                        Buscar en todos los productos
                      </Button>
                    </div>
                  </CommandEmpty>
                ) : null}
              </CommandList>
            </Command>
          </PopoverContent>
        )}
      </Popover>
    </div>
  );
}
