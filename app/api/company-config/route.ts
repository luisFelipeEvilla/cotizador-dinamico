import { NextResponse } from "next/server";

// GET - Obtener configuración de empresa
export async function GET() {
  try {
    // Si no hay configuración, devolver valores por defecto
    return NextResponse.json({
      companyName: "ZEROQ",
      logoUrl: "/logo-zeroq.svg",
      logoAlt: "ZEROQ Logo",
      primaryColor: "#1e40af",
      secondaryColor: "#64748b",
      tagline: "skip the line",
      isActive: true,
    });
  } catch (error) {
    console.error("Error fetching company config:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
