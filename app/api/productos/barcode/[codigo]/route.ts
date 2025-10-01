import type { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { authenticate } from "@/lib/auth"
import { errorResponse, successResponse } from "@/lib/api-response"

export async function GET(request: NextRequest, { params }: { params: { codigo: string } }) {
  try {
    await authenticate(request)

    const producto = await prisma.producto.findUnique({
      where: { codigo_barras: params.codigo },
      include: {
        categoria: true,
        marca: true,
        inventarios: {
          include: { almacen: true },
        },
      },
    })

    if (!producto) {
      return errorResponse("Producto no encontrado", 404)
    }

    const stock_disponible = producto.inventarios.reduce((sum, inv) => sum + inv.stock_actual, 0)

    return Response.json(
      successResponse({
        producto: {
          ...producto,
          stock_disponible,
        },
      }),
    )
  } catch (error: any) {
    console.error("Error buscando producto:", error)
    return errorResponse(error.message || "Error al buscar producto", 500)
  }
}
