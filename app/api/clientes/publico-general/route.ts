import type { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { authenticate } from "@/lib/auth"
import { errorResponse, successResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  try {
    await authenticate(request)

    const clientePublico = await prisma.cliente.findFirst({
      where: { es_publico_general: true },
    })

    if (!clientePublico) {
      return errorResponse("Cliente público general no encontrado", 404)
    }

    return Response.json(successResponse(clientePublico))
  } catch (error: any) {
    console.error("Error obteniendo cliente público:", error)
    return errorResponse(error.message || "Error al obtener cliente público", 500)
  }
}
