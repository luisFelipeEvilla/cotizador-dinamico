"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Menu,
  Calculator,
  Home,
  CreditCard,
  Package,
  LogIn,
  LogOut,
  User,
  ShoppingBag,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuContent,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CartIcon } from "@/components/cart/cart-icon";
import { SearchBar } from "@/components/search-bar";
import { useCompanyConfig } from "@/hooks/use-company-config";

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
  const [isOpen, setIsOpen] = React.useState(false);
  const { data: session, status } = useSession();
  const { config: companyConfig, loading: configLoading } = useCompanyConfig();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 min-w-full">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 text-2xl font-bold text-slate-800"
        >
          {configLoading ? (
            <div className="h-12 w-12 bg-muted animate-pulse rounded" />
          ) : (
            <img
              src={companyConfig.logoUrl}
              alt={companyConfig.logoAlt}
              className="h-12 w-auto object-contain"
            />
          )}
        </Link>

        {/* <SearchBar className="max-w-md ml-8" placeholder="Buscar productos..." /> */}


        {/* Cart and Auth Section */}

        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center gap-2">
          <CartIcon />
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <div className="flex flex-col space-y-4">
                <div className="flex items-center space-x-2 pb-4 border-b">
                  {configLoading ? (
                    <div className="h-6 w-6 bg-muted animate-pulse rounded" />
                  ) : (
                    <img
                      src={companyConfig.logoUrl}
                      alt={companyConfig.logoAlt}
                      className="h-6 w-auto object-contain"
                    />
                  )}
                  <span className="font-bold text-xl">
                    {companyConfig.companyName}
                  </span>
                </div>

                {/* Mobile Search Bar */}
                <div className="pb-4">
                  <SearchBar
                    className="w-full"
                    placeholder="Buscar productos..."
                  />
                </div>

                <nav className="flex flex-col space-y-2">
                  {publicNavigationItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                          pathname === item.href &&
                            "bg-accent text-accent-foreground"
                        )}
                      >
                        {Icon && <Icon className="h-4 w-4" />}
                        {item.title}
                      </Link>
                    );
                  })}

                  {/* Auth Section Mobile */}
                  <div className="pt-4 border-t">
                    {session ? (
                      <div className="space-y-2">
                        <div className="px-3 py-2 text-sm text-muted-foreground">
                          {session.user?.name}
                        </div>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            signOut();
                            setIsOpen(false);
                          }}
                          className="w-full justify-start"
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Cerrar Sesión
                        </Button>
                      </div>
                    ) : (
                      <Link href="/auth/login" onClick={() => setIsOpen(false)}>
                        <Button
                          variant="ghost"
                          className="w-full justify-start"
                        >
                          <LogIn className="h-4 w-4 mr-2" />
                          Iniciar Sesión
                        </Button>
                      </Link>
                    )}
                  </div>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
