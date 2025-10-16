"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calculator,
  Home,
  CreditCard,
  ShoppingBag,
  ChevronLeft,
  MoreVertical,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  NavigationMenuLink
} from "@/components/ui/navigation-menu";
import { useQuoteStore } from "@/stores/quote-store";
import { useQuoteNavigation } from "@/providers/quote-navigation-provider";

const publicNavigationItems = [
  {
    title: "Inicio",
    href: "/",
    icon: Home,
  },
  {
    title: "Productos",
    href: "/products",
    icon: ShoppingBag,
  },
  {
    title: "Cotizador",
    href: "/quote",
    icon: Calculator,
  },
  {
    title: "Pagos",
    href: "/payment-simulation",
    icon: CreditCard,
  },
];

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a"> & {
    title: string;
    href: string;
    icon?: React.ComponentType<{ className?: string }>;
  }
>(({ className, title, href, icon: Icon, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          ref={ref}
          href={href}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="flex items-center gap-2 text-sm font-medium leading-none">
            {Icon && <Icon className="h-4 w-4" />}
            {title}
          </div>
          {children && (
            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
              {children}
            </p>
          )}
        </Link>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { quote } = useQuoteStore();
  const { currentStep, totalSteps, stepName } = useQuoteNavigation();

  // Check if we're on a quote page
  const isQuotePage = pathname?.includes("/quote/") && pathname !== "/quote";

  if (isQuotePage) {
    return (
      <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
        <div className="flex items-center justify-between p-4 max-w-md mx-auto">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="flex-1 text-center">
            <h1 className="font-semibold text-base">
              Cotización #{quote?.id?.slice(-6) || "------"}
            </h1>
            <p className="text-xs text-muted-foreground">
              Paso {currentStep + 1} de {totalSteps}: {stepName}
            </p>
          </div>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <MoreVertical className="h-6 w-6" />
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 min-w-full">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 text-2xl font-bold text-slate-800"
        >
          <img
            src="/logo-zeroq.svg"
            alt="ZEROQ Logo"
            className="h-12 w-auto object-contain"
          />
        </Link>
      </div>
    </header>
  );
}
