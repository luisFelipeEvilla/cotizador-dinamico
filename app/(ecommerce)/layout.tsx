import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Navbar } from "@/components/navbar";
import "../globals.css";

export const metadata: Metadata = {
  title: "Cotizador Pro",
  description: "Cotizador Pro",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {/* <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      > */}
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
      {/* </ThemeProvider> */}
    </>
  );
}
