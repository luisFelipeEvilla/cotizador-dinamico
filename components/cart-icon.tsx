"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/contexts/cart-context";
import { Badge } from "@/components/ui/badge";

export function CartIcon() {
  const { state } = useCart();

  return (
    <Link href="/cart" className="relative">
      <ShoppingCart className="h-6 w-6" />
      {state.totalItems > 0 && (
        <Badge 
          variant="destructive" 
          className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
        >
          {state.totalItems}
        </Badge>
      )}
    </Link>
  );
}
