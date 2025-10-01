import type { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyPassword, generateToken } from "@/lib/auth"
import { errorResponse, successResponse } from "@/lib/api-response"

export async function POST(request: NextRequest) {
  try {
    const { usuario, contraseña } = await request.json()

    if (!usuario || !contraseña) {
      return errorResponse("Usuario y contraseña requeridos", 400)
    }

    // Buscar usuario con relaciones
    const usuarioDb = await prisma.usuario.findUnique({
      where: { usuario },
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

    if (!usuarioDb || !usuarioDb.activo) {
      return errorResponse("Credenciales inválidas", 401)
    }

    // Verificar contraseña
    const passwordValida = await verifyPassword(contraseña, usuarioDb.contraseña)
    if (!passwordValida) {
      return errorResponse("Credenciales inválidas", 401)
    }

    // Actualizar último acceso
    await prisma.usuario.update({
      where: { id_usuario: usuarioDb.id_usuario },
      data: { ultimo_acceso: new Date() },
    })

    // Preparar datos de respuesta
    const roles = usuarioDb.usuarioRoles.map((ur) => ur.rol)
    const rolesNombres = roles.map((r) => r.nombre)
    const cajaAsignada = usuarioDb.empleado.asignacionesCaja[0]?.caja || null

    // Generar token
    const token = generateToken({
      id_usuario: usuarioDb.id_usuario,
      id_empleado: usuarioDb.empleado.id_empleado,
      usuario: usuarioDb.usuario,
      roles: rolesNombres,
    })

    return Response.json(
      successResponse({
        token,
        usuario: {
          id_usuario: usuarioDb.id_usuario,
          usuario: usuarioDb.usuario,
          id_empleado: usuarioDb.id_empleado,
          activo: usuarioDb.activo,
        },
        empleado: usuarioDb.empleado,
        roles,
        sucursal: usuarioDb.empleado.sucursal,
        caja: cajaAsignada,
      }),
    )
  } catch (error) {
    console.error("Error en login:", error)
    return errorResponse("Error al iniciar sesión", 500)
  }
}
