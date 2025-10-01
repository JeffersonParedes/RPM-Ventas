import type { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { authenticate } from "@/lib/auth"
import { errorResponse, successResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  try {
    await authenticate(request)

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    const where: any = { activo: true }

    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: "insensitive" } },
        { codigo: { contains: search, mode: "insensitive" } },
        { codigo_barras: { contains: search, mode: "insensitive" } },
      ]
    }

    const productos = await prisma.producto.findMany({
      where,
      include: {
        categoria: true,
        marca: true,
        inventarios: {
          include: {
            almacen: true,
          },
        },
      },
      take: limit,
      orderBy: { nombre: "asc" },
    })

    // Calcular stock disponible
    const productosConStock = productos.map((p) => ({
      ...p,
      stock_disponible: p.inventarios.reduce((sum, inv) => sum + inv.stock_actual, 0),
    }))

    return Response.json(successResponse({ productos: productosConStock }))
  } catch (error: any) {
    console.error("Error obteniendo productos:", error)
    return errorResponse(error.message || "Error al obtener productos", 500)
  }
}
