"use client";

import Image from "next/image";
import type { QuoteItem } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Trash2, ArrowRightLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CLOUD_FRONT_DOMAIN
} from "@/lib/config";

interface QuoteDetailsProps {
  items: QuoteItem[];
  isEditing: boolean;
  onUpdate?: (items: QuoteItem[]) => void;
  onDeleteItem?: (id: string) => void;
}

export function QuoteTable({
  items,
  isEditing,
  onUpdate,
  onDeleteItem,
}: QuoteDetailsProps) {
  const handleItemChange = (
    id: string,
    field: keyof QuoteItem,
    value: string | number
  ) => {
    if (!onUpdate) return;

    const updatedItems = items.map((item) => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    });
    onUpdate(updatedItems);
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[80px]">Producto</TableHead>
          <TableHead>Descripción</TableHead>
          <TableHead>SKU</TableHead>
          <TableHead>Talla</TableHead>
          <TableHead>Color</TableHead>
          <TableHead className="text-right">Precio Unit.</TableHead>
          <TableHead className="text-center">Cantidad</TableHead>
          <TableHead className="text-right">Subtotal</TableHead>
          {isEditing && (
            <TableHead className="text-center w-[50px]">Acción</TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow
            key={item.id}
            className={cn(
              item.substitutedFrom && "bg-amber-50 hover:bg-amber-100/80"
            )}
          >
            <TableCell>
              <Image
                src={
                  item.imageUrl?.replace(
                    `${"https://dev-dynamic-quote-us-east-2-181276599638"}.s3.${"us-east-2"}.amazonaws.com/images`,
                    CLOUD_FRONT_DOMAIN
                  ) || "/placeholder.svg"
                }
                alt={item.name}
                width={64}
                height={64}
                className="rounded-md object-cover"
              />
            </TableCell>
            <TableCell className="font-medium">
              <div className="flex flex-col">
                <span>{item.name}</span>
                {item.substitutedFrom && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-800 font-semibold mt-1">
                    <ArrowRightLeft className="h-3 w-3" />
                    <span>Sustituye a: {item.substitutedFrom.name}</span>
                  </div>
                )}
              </div>
            </TableCell>
            <TableCell className="font-mono text-sm text-muted-foreground">
              {item.sku}
            </TableCell>
            <TableCell>
              {isEditing ? (
                <Select
                  defaultValue={item.size}
                  value={item.size}
                  onValueChange={(value) =>
                    handleItemChange(item.id, "size", value)
                  }
                >
                  <SelectTrigger className="w-[80px]">
                    <SelectValue placeholder="Talla" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="XS">XS</SelectItem>
                    <SelectItem value="S">S</SelectItem>
                    <SelectItem value="M">M</SelectItem>
                    <SelectItem value="L">L</SelectItem>
                    <SelectItem value="XL">XL</SelectItem>
                    <SelectItem value="32">32</SelectItem>
                    <SelectItem value="42">42</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                item.size
              )}
            </TableCell>
            <TableCell>
              {isEditing ? (
                <Select
                  defaultValue={item.color}
                  value={item.color}
                  onValueChange={(value) =>
                    handleItemChange(item.id, "color", value)
                  }
                >
                  <SelectTrigger className="w-[100px]">
                    <SelectValue placeholder="Color" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Azul">Azul</SelectItem>
                    <SelectItem value="Negro">Negro</SelectItem>
                    <SelectItem value="Blanco">Blanco</SelectItem>
                    <SelectItem value="Rojo">Rojo</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                item.color
              )}
            </TableCell>
            <TableCell className="text-right">
              ${parseFloat(item.price.toString()).toFixed(2)}
            </TableCell>
            <TableCell className="text-center">
              {isEditing ? (
                <Input
                  type="number"
                  min="1"
                  value={item.quantity}
                  className="w-16 text-center mx-auto"
                  onChange={(e) =>
                    handleItemChange(
                      item.id,
                      "quantity",
                      Number.parseInt(e.target.value, 10) || 1
                    )
                  }
                />
              ) : (
                item.quantity
              )}
            </TableCell>
            <TableCell className="text-right font-medium">
              ${(item.price * item.quantity).toFixed(2)}
            </TableCell>
            {isEditing && (
              <TableCell className="text-center">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDeleteItem?.(item.id)}
                  aria-label="Eliminar producto"
                >
                  <Trash2 className="h-4 w-4 text-red-500 hover:text-red-600" />
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
