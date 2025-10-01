import type { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { hashPassword } from "@/lib/auth"
import { errorResponse, successResponse } from "@/lib/api-response"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { usuario, contraseña, nombre, dni, correo, telefono, direccion, cargo, id_sucursal, id_rol } = body

    // Validar campos requeridos
    if (!usuario || !contraseña || !nombre || !dni || !id_sucursal || !id_rol) {
      return errorResponse("Faltan campos requeridos", 400)
    }

    // Verificar si usuario ya existe
    const usuarioExiste = await prisma.usuario.findUnique({
      where: { usuario },
    })
    if (usuarioExiste) {
      return errorResponse("El usuario ya existe", 400)
    }

    // Verificar si DNI ya existe
    const dniExiste = await prisma.empleado.findUnique({
      where: { dni },
    })
    if (dniExiste) {
      return errorResponse("El DNI ya está registrado", 400)
    }

    // Hash de contraseña
    const contraseñaHash = await hashPassword(contraseña)

    // Transacción para crear empleado y usuario
    const resultado = await prisma.$transaction(async (tx) => {
      // Crear empleado
      const nuevoEmpleado = await tx.empleado.create({
        data: {
          nombre,
          dni,
          correo,
          telefono,
          direccion,
          cargo,
          id_sucursal,
          fecha_contratacion: new Date(),
        },
      })

      // Crear usuario
      const nuevoUsuario = await tx.usuario.create({
        data: {
          usuario,
          contraseña: contraseñaHash,
          id_empleado: nuevoEmpleado.id_empleado,
        },
      })

      // Asignar rol
      await tx.usuarioRol.create({
        data: {
          id_usuario: nuevoUsuario.id_usuario,
          id_rol,
        },
      })

      // Si es vendedor, asignar caja automáticamente
      if (id_rol === 2) {
        // 2 = vendedor
        const cajaDisponible = await tx.caja.findFirst({
          where: {
            id_sucursal,
            estado: "activa",
          },
        })

        if (cajaDisponible) {
          await tx.asignacionCaja.create({
            data: {
              id_empleado: nuevoEmpleado.id_empleado,
              id_caja: cajaDisponible.id_caja,
              turno: "manana",
            },
          })
        }
      }

      return { usuario: nuevoUsuario, empleado: nuevoEmpleado }
    })

    return Response.json(successResponse(resultado, "Empleado registrado exitosamente"), { status: 201 })
  } catch (error) {
    console.error("Error en registro:", error)
    return errorResponse("Error al registrar empleado", 500)
  }
}
