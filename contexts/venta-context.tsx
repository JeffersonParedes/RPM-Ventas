"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { ProductoCarrito, Cliente, MetodoPago, Venta, DetalleVenta } from "@/lib/types"
import {
  clientes,
  inventario,
  ventas,
  detallesVenta,
  movimientosInventario,
  movimientosCaja,
  cajas,
} from "@/lib/mock-data"
import { useAuth } from "./auth-context"
import { toast } from "sonner"

interface VentaContextType {
  carrito: ProductoCarrito[]
  cliente: Cliente
  metodoPago: MetodoPago
  montoRecibido: number
  observaciones: string

  // Acciones
  agregarProducto: (producto: any, cantidad: number) => void
  actualizarCantidad: (idProducto: number, cantidad: number) => void
  eliminarProducto: (idProducto: number) => void
  setCliente: (cliente: Cliente) => void
  setMetodoPago: (metodo: MetodoPago) => void
  setMontoRecibido: (monto: number) => void
  setObservaciones: (obs: string) => void
  limpiarCarrito: () => void

  // Calculados
  subtotal: number
  impuestos: number
  total: number
  cambio: number

  // Venta
  registrarVenta: () => Promise<Venta>
}

const VentaContext = createContext<VentaContextType | undefined>(undefined)

export function VentaProvider({ children }: { children: ReactNode }) {
  const { empleado, sucursal, caja } = useAuth()
  const [carrito, setCarrito] = useState<ProductoCarrito[]>([])
  const [cliente, setClienteState] = useState<Cliente>(clientes[0]) // Público General por defecto
  const [metodoPago, setMetodoPagoState] = useState<MetodoPago>("efectivo")
  const [montoRecibido, setMontoRecibidoState] = useState<number>(0)
  const [observaciones, setObservacionesState] = useState<string>("")

  // Función para obtener stock disponible
  const obtenerStock = (idProducto: number): number => {
    const inv = inventario.find(
      (i) => i.id_producto === idProducto && i.id_almacen === 1, // Almacén principal
    )
    return inv ? inv.stock_actual : 0
  }

  // Función para verificar stock
  const verificarStock = (idProducto: number, cantidad: number): boolean => {
    const stockDisponible = obtenerStock(idProducto)
    if (stockDisponible < cantidad) {
      toast.error(`Stock insuficiente. Disponible: ${stockDisponible}`)
      return false
    }
    return true
  }

  const agregarProducto = (producto: any, cantidad = 1) => {
    if (!verificarStock(producto.id_producto, cantidad)) {
      return
    }

    const productoExistente = carrito.find((p) => p.id_producto === producto.id_producto)

    if (productoExistente) {
      const nuevaCantidad = productoExistente.cantidad + cantidad
      if (!verificarStock(producto.id_producto, nuevaCantidad)) {
        return
      }
      actualizarCantidad(producto.id_producto, nuevaCantidad)
    } else {
      const nuevoProducto: ProductoCarrito = {
        id_producto: producto.id_producto,
        codigo: producto.codigo,
        nombre: producto.nombre,
        precio_unitario: producto.precio,
        cantidad,
        subtotal: producto.precio * cantidad,
        stock_disponible: obtenerStock(producto.id_producto),
      }
      setCarrito((prev) => [...prev, nuevoProducto])
    }
  }

  const actualizarCantidad = (idProducto: number, cantidad: number) => {
    if (cantidad <= 0) {
      eliminarProducto(idProducto)
      return
    }

    if (!verificarStock(idProducto, cantidad)) {
      return
    }

    setCarrito((prev) =>
      prev.map((producto) =>
        producto.id_producto === idProducto
          ? {
              ...producto,
              cantidad,
              subtotal: producto.precio_unitario * cantidad,
            }
          : producto,
      ),
    )
  }

  const eliminarProducto = (idProducto: number) => {
    setCarrito((prev) => prev.filter((p) => p.id_producto !== idProducto))
  }

  const setCliente = (nuevoCliente: Cliente) => {
    setClienteState(nuevoCliente)
  }

  const setMetodoPago = (metodo: MetodoPago) => {
    setMetodoPagoState(metodo)
    if (metodo !== "efectivo") {
      setMontoRecibidoState(0)
    }
  }

  const setMontoRecibido = (monto: number) => {
    setMontoRecibidoState(monto)
  }

  const setObservaciones = (obs: string) => {
    setObservacionesState(obs)
  }

  const limpiarCarrito = () => {
    setCarrito([])
    setClienteState(clientes[0]) // Volver a Público General
    setMetodoPagoState("efectivo")
    setMontoRecibidoState(0)
    setObservacionesState("")
  }

  // Cálculos
  const subtotal = carrito.reduce((acc, prod) => acc + prod.subtotal, 0)
  const impuestos = subtotal * 0.18 // IGV 18%
  const descuentos = 0 // Por ahora sin descuentos
  const total = subtotal + impuestos - descuentos
  const cambio = metodoPago === "efectivo" && montoRecibido > total ? montoRecibido - total : 0

  // Generar número de venta
  const generarNumeroVenta = (): string => {
    const año = new Date().getFullYear()
    const ultimaVenta = ventas[ventas.length - 1]
    const ultimoNumero = ultimaVenta ? Number.parseInt(ultimaVenta.numero_venta.split("-")[2]) : 0
    const nuevoNumero = (ultimoNumero + 1).toString().padStart(5, "0")
    return `VNT-${año}-${nuevoNumero}`
  }

  const registrarVenta = async (): Promise<Venta> => {
    if (!empleado || !sucursal || !caja) {
      throw new Error("Datos de sesión incompletos")
    }

    if (carrito.length === 0) {
      throw new Error("Debe agregar al menos un producto")
    }

    if (metodoPago === "efectivo" && montoRecibido < total) {
      throw new Error("Monto recibido insuficiente")
    }

    // Verificar stock final
    for (const producto of carrito) {
      if (!verificarStock(producto.id_producto, producto.cantidad)) {
        throw new Error(`Stock insuficiente para ${producto.nombre}`)
      }
    }

    // Crear venta
    const numeroVenta = generarNumeroVenta()
    const nuevaVentaId = Math.max(...ventas.map((v) => v.id_venta), 0) + 1

    const nuevaVenta: Venta = {
      id_venta: nuevaVentaId,
      numero_venta: numeroVenta,
      tipo_comprobante: "boleta",
      fecha: new Date(),
      id_cliente: cliente.id_cliente,
      id_empleado: empleado.id_empleado,
      id_sucursal: sucursal.id_sucursal,
      id_caja: caja.id_caja,
      canal_venta: "tienda",
      metodo_pago: metodoPago,
      monto_recibido: metodoPago === "efectivo" ? montoRecibido : total,
      cambio: cambio,
      subtotal: subtotal,
      impuestos: impuestos,
      descuentos: descuentos,
      total: total,
      estado: "confirmada",
      observaciones: observaciones,
    }

    ventas.push(nuevaVenta)

    // Crear detalles de venta
    carrito.forEach((producto, index) => {
      const nuevoDetalleId = Math.max(...detallesVenta.map((d) => d.id_detalle), 0) + 1 + index
      const detalle: DetalleVenta = {
        id_detalle: nuevoDetalleId,
        id_venta: nuevaVentaId,
        id_producto: producto.id_producto,
        cantidad: producto.cantidad,
        precio_unitario: producto.precio_unitario,
        descuento_linea: 0,
        subtotal: producto.subtotal,
      }
      detallesVenta.push(detalle)
    })

    // Actualizar inventario
    carrito.forEach((producto) => {
      const inv = inventario.find((i) => i.id_producto === producto.id_producto && i.id_almacen === 1)
      if (inv) {
        inv.stock_actual -= producto.cantidad

        // Crear movimiento de inventario
        const nuevoMovimientoId = Math.max(...movimientosInventario.map((m) => m.id_movimiento), 0) + 1
        movimientosInventario.push({
          id_movimiento: nuevoMovimientoId,
          id_inventario: inv.id_inventario,
          tipo_movimiento: "salida",
          cantidad: producto.cantidad,
          motivo: "Venta",
          fecha: new Date(),
          id_empleado: empleado.id_empleado,
          referencia: numeroVenta,
        })

        // Alerta de stock bajo
        if (inv.stock_actual <= inv.stock_minimo) {
          toast.warning(`Stock bajo: ${producto.nombre}. Disponible: ${inv.stock_actual}`)
        }
      }
    })

    // Actualizar caja
    const cajaActual = cajas.find((c) => c.id_caja === caja.id_caja)
    if (cajaActual) {
      cajaActual.saldo_actual += total

      // Crear movimiento de caja
      const nuevoMovimientoCajaId = Math.max(...movimientosCaja.map((m) => m.id_movimiento_caja), 0) + 1
      movimientosCaja.push({
        id_movimiento_caja: nuevoMovimientoCajaId,
        id_caja: caja.id_caja,
        id_empleado: empleado.id_empleado,
        tipo_movimiento: "venta",
        monto: total,
        metodo_pago: metodoPago,
        referencia: numeroVenta,
        fecha: new Date(),
        observaciones: `Venta registrada: ${numeroVenta}`,
      })
    }

    return nuevaVenta
  }

  const value: VentaContextType = {
    carrito,
    cliente,
    metodoPago,
    montoRecibido,
    observaciones,
    agregarProducto,
    actualizarCantidad,
    eliminarProducto,
    setCliente,
    setMetodoPago,
    setMontoRecibido,
    setObservaciones,
    limpiarCarrito,
    subtotal,
    impuestos,
    total,
    cambio,
    registrarVenta,
  }

  return <VentaContext.Provider value={value}>{children}</VentaContext.Provider>
}

export function useVenta() {
  const context = useContext(VentaContext)
  if (context === undefined) {
    throw new Error("useVenta must be used within a VentaProvider")
  }
  return context
}
