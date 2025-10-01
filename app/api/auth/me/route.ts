import type { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { authenticate } from "@/lib/auth"
import { errorResponse, successResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  try {
    const payload = await authenticate(request)

    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario: payload.id_usuario },
      include: {
        empleado: {
          include: {
            sucursal: true,
            asignacionesCaja: {
              where: { activa: true },
              include: { caja: true },
              take: 1,
            },
          },
        },
        usuarioRoles: {
          where: { activo: true },
          include: { rol: true },
        },
      },
    })

    if (!usuario) {
      return errorResponse("Usuario no encontrado", 404)
    }

    const roles = usuario.usuarioRoles.map((ur) => ur.rol)
    const cajaAsignada = usuario.empleado.asignacionesCaja[0]?.caja || null

    return Response.json(
      successResponse({
        usuario: {
          id_usuario: usuario.id_usuario,
          usuario: usuario.usuario,
          id_empleado: usuario.id_empleado,
          activo: usuario.activo,
        },
        empleado: usuario.empleado,
        roles,
        sucursal: usuario.empleado.sucursal,
        caja: cajaAsignada,
      }),
    )
  } catch (error: any) {
    console.error("Error obteniendo usuario:", error)
    return errorResponse(error.message || "Error al obtener usuario", 401)
  }
}
