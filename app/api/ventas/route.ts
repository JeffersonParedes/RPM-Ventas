import type { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { authenticate } from "@/lib/auth"
import { errorResponse, successResponse } from "@/lib/api-response"
import { generarNumeroVenta } from "@/lib/utils/numero-venta"

export async function POST(request: NextRequest) {
  try {
    await authenticate(request)
    const body = await request.json()

    const {
      id_cliente,
      id_empleado,
      id_sucursal,
      id_caja,
      tipo_comprobante,
      canal_venta,
      metodo_pago,
      monto_recibido,
      observaciones,
      productos,
    } = body

    if (!productos || productos.length === 0) {
      return errorResponse("Debe incluir al menos un producto", 400)
    }

    // TRANSACCIÓN COMPLETA
    const resultado = await prisma.$transaction(async (tx) => {
      // Validar existencia de claves foráneas
    const cliente = await tx.cliente.findUnique({ where: { id_cliente } })
    const empleado = await tx.empleado.findUnique({ where: { id_empleado } })
    const caja = await tx.caja.findUnique({ where: { id_caja } })
    const sucursal = await tx.sucursal.findUnique({ where: { id_sucursal } })

    if (!cliente || !empleado || !caja || !sucursal) {
    throw new Error("IDs referenciados no válidos")
    }

      // 1. Validar stock
      for (const item of productos) {
        const inventario = await tx.inventario.findFirst({
          where: {
            id_producto: item.id_producto,
            almacen: { id_sucursal },
          },
        })

        if (!inventario || inventario.stock_actual < item.cantidad) {
          throw new Error(
            `Stock insuficiente para producto ${item.id_producto}. ` + `Disponible: ${inventario?.stock_actual || 0}`,
          )
        }
      }

      // 2. Calcular totales
      const subtotal = productos.reduce((sum: number, p: any) => sum + p.cantidad * p.precio_unitario, 0)
      const impuestos = subtotal * 0.18
      const total = subtotal + impuestos
      const cambio = metodo_pago === "efectivo" ? Math.max(0, (monto_recibido || total) - total) : 0

      // 3. Generar número de venta
      const ultimaVenta = await tx.venta.findFirst({
        orderBy: { id_venta: "desc" },
        select: { numero_venta: true },
      })
      const numeroVenta = generarNumeroVenta(ultimaVenta?.numero_venta)

      // 4. Crear venta
      const venta = await tx.venta.create({
        data: {
          numero_venta: numeroVenta,
          tipo_comprobante,
          id_cliente,
          id_empleado,
          id_sucursal,
          id_caja,
          canal_venta,
          metodo_pago,
          monto_recibido: monto_recibido || total,
          cambio,
          subtotal,
          impuestos,
          descuentos: 0,
          total,
          estado: "confirmada",
          observaciones,
        },
      })

      // 5. Crear detalles
      const detalles = await Promise.all(
        productos.map((p: any) =>
          tx.detalleVenta.create({
            data: {
              id_venta: venta.id_venta,
              id_producto: p.id_producto,
              cantidad: p.cantidad,
              precio_unitario: p.precio_unitario,
              descuento_linea: 0,
              subtotal: p.cantidad * p.precio_unitario,
            },
          }),
        ),
      )

      // 6. Actualizar inventario
      for (const item of productos) {
        const inventario = await tx.inventario.findFirst({
          where: {
            id_producto: item.id_producto,
            almacen: { id_sucursal },
          },
        })

        if (inventario) {
          await tx.inventario.update({
            where: { id_inventario: inventario.id_inventario },
            data: { stock_actual: { decrement: item.cantidad } },
          })

          await tx.movimientoInventario.create({
            data: {
              id_inventario: inventario.id_inventario,
              tipo_movimiento: "salida",
              cantidad: item.cantidad,
              motivo: "Venta",
              id_empleado,
              referencia: numeroVenta,
            },
          })
        }
      }

      // 7. Actualizar caja
      await tx.caja.update({
        where: { id_caja },
        data: { saldo_actual: { increment: total } },
      })

      await tx.movimientoCaja.create({
        data: {
          id_caja,
          id_empleado,
          tipo_movimiento: "venta",
          monto: total,
          metodo_pago,
          referencia: numeroVenta,
          observaciones: `Venta ${numeroVenta}`,
        },
      })

      return { venta, detalles, numero_venta: numeroVenta }
    })

    return Response.json(successResponse(resultado, "Venta registrada exitosamente"), { status: 201 })
  } catch (error: any) {
    console.error("Error registrando venta:", error)
    return errorResponse(error.message || "Error al registrar venta", 400)
  }
}

export async function GET(request: NextRequest) {
  try {
    await authenticate(request)

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const skip = (page - 1) * limit

    const where: any = {}

    const fechaDesde = searchParams.get("fecha_desde")
    const fechaHasta = searchParams.get("fecha_hasta")
    if (fechaDesde || fechaHasta) {
      where.fecha = {}
      if (fechaDesde) where.fecha.gte = new Date(fechaDesde)
      if (fechaHasta) where.fecha.lte = new Date(fechaHasta)
    }

    const [ventas, total] = await Promise.all([
      prisma.venta.findMany({
        where,
        include: {
          cliente: true,
          empleado: true,
          sucursal: true,
          caja: true,
        },
        orderBy: { fecha: "desc" },
        skip,
        take: limit,
      }),
      prisma.venta.count({ where }),
    ])

    return Response.json(
      successResponse({
        ventas,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      }),
    )
  } catch (error: any) {
    console.error("Error obteniendo ventas:", error)
    return errorResponse(error.message || "Error al obtener ventas", 500)
  }
}
