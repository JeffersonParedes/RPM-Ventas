"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { EstadoBadge } from "@/components/estado-badge"
import {
  clientes,
  empleados,
  detallesVenta,
  inventario,
  movimientosInventario,
  movimientosCaja,
  cajas,
  productos,
  sucursales,
} from "@/lib/mock-data"
import { generarTicketTXT, generarFacturaTXT, imprimirDocumento } from "@/lib/document-generator"
import type { Venta } from "@/lib/types"
import { Eye, Printer, X, AlertTriangle } from "lucide-react"
import { toast } from "sonner"

interface VentasTableProps {
  ventas: Venta[]
  onVerDetalle: (venta: Venta) => void
  currentPage: number
  itemsPerPage: number
}

export function VentasTable({ ventas: ventasProps, onVerDetalle, currentPage, itemsPerPage }: VentasTableProps) {
  const { rol, empleado } = useAuth()
  const [ventaAnular, setVentaAnular] = useState<Venta | null>(null)
  const [motivoAnulacion, setMotivoAnulacion] = useState("")

  const getTipoComprobanteColor = (tipo: string) => {
    switch (tipo) {
      case "factura":
        return "bg-blue-100 text-blue-800"
      case "boleta":
        return "bg-green-100 text-green-800"
      case "ticket":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleAnularVenta = (venta: Venta) => {
    if (venta.estado !== "confirmada") {
      toast.error("Solo se pueden anular ventas confirmadas")
      return
    }

    if (rol?.nombre !== "supervisor") {
      toast.error("Solo los supervisores pueden anular ventas")
      return
    }

    setVentaAnular(venta)
  }

  const confirmarAnulacion = () => {
    if (!ventaAnular || !empleado) return

    if (motivoAnulacion.trim().length < 10) {
      toast.error("El motivo debe tener al menos 10 caracteres")
      return
    }

    // Cambiar estado de la venta
    ventaAnular.estado = "anulada"
    ventaAnular.observaciones = `ANULADA: ${motivoAnulacion}`

    // Revertir inventario
    const detalles = detallesVenta.filter((d) => d.id_venta === ventaAnular.id_venta)
    detalles.forEach((detalle) => {
      const inv = inventario.find((i) => i.id_producto === detalle.id_producto)

      if (inv) {
        inv.stock_actual += detalle.cantidad

        // Crear movimiento de ajuste
        const nuevoMovimientoId = Math.max(...movimientosInventario.map((m) => m.id_movimiento), 0) + 1
        movimientosInventario.push({
          id_movimiento: nuevoMovimientoId,
          id_inventario: inv.id_inventario,
          tipo_movimiento: "ajuste",
          cantidad: detalle.cantidad,
          motivo: "Anulación de venta",
          fecha: new Date(),
          id_empleado: empleado.id_empleado,
          referencia: ventaAnular.numero_venta,
        })
      }
    })

    // Ajustar caja (movimiento negativo)
    const cajaVenta = cajas.find((c) => c.id_caja === ventaAnular.id_caja)
    if (cajaVenta) {
      cajaVenta.saldo_actual -= ventaAnular.total

      const nuevoMovimientoCajaId = Math.max(...movimientosCaja.map((m) => m.id_movimiento_caja), 0) + 1
      movimientosCaja.push({
        id_movimiento_caja: nuevoMovimientoCajaId,
        id_caja: cajaVenta.id_caja,
        id_empleado: empleado.id_empleado,
        tipo_movimiento: "anulacion",
        monto: -ventaAnular.total,
        metodo_pago: ventaAnular.metodo_pago,
        referencia: ventaAnular.numero_venta,
        fecha: new Date(),
        observaciones: `Anulación: ${motivoAnulacion}`,
      })
    }

    setVentaAnular(null)
    setMotivoAnulacion("")
    toast.success("Venta anulada exitosamente")
  }

  const handleImprimir = (venta: Venta) => {
    const cliente = clientes.find((c) => c.id_cliente === venta.id_cliente)
    const empleadoVenta = empleados.find((e) => e.id_empleado === venta.id_empleado)
    const sucursal = sucursales.find((s) => s.id_sucursal === venta.id_sucursal)
    const caja = cajas.find((c) => c.id_caja === venta.id_caja)
    const detalles = detallesVenta
      .filter((d) => d.id_venta === venta.id_venta)
      .map((detalle) => ({
        ...detalle,
        producto: productos.find((p) => p.id_producto === detalle.id_producto),
      }))

    const ventaCompleta = {
      venta,
      cliente,
      empleado: empleadoVenta,
      sucursal,
      caja,
      detalles,
    }

    // Mostrar opciones de impresión
    const opcion = confirm("¿Desea imprimir como FACTURA? \n\nAceptar = Factura completa\nCancelar = Ticket simple")

    if (opcion) {
      const factura = generarFacturaTXT(ventaCompleta)
      imprimirDocumento(factura)
      toast.success("Factura enviada a impresión")
    } else {
      const ticket = generarTicketTXT(ventaCompleta)
      imprimirDocumento(ticket)
      toast.success("Ticket enviado a impresión")
    }
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N°</TableHead>
              <TableHead>Código Venta</TableHead>
              <TableHead>Tipo Comprob.</TableHead>
              <TableHead>Fecha/Hora</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Vendedor</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-center">Opciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ventasProps.map((venta, index) => {
              const cliente = clientes.find((c) => c.id_cliente === venta.id_cliente)
              const vendedor = empleados.find((e) => e.id_empleado === venta.id_empleado)
              const numeroFila = (currentPage - 1) * itemsPerPage + index + 1

              return (
                <TableRow key={venta.id_venta} className="hover:bg-muted/50">
                  <TableCell className="font-medium">{numeroFila}</TableCell>
                  <TableCell className="font-mono text-sm">{venta.numero_venta}</TableCell>
                  <TableCell>
                    <Badge className={getTipoComprobanteColor(venta.tipo_comprobante)} variant="secondary">
                      {venta.tipo_comprobante}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{new Date(venta.fecha).toLocaleDateString("es-PE")}</div>
                      <div className="text-muted-foreground">{new Date(venta.fecha).toLocaleTimeString("es-PE")}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">{cliente?.nombre}</div>
                      {cliente?.dni && <div className="text-muted-foreground">DNI: {cliente.dni}</div>}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{vendedor?.nombre}</TableCell>
                  <TableCell className="text-right font-semibold">S/ {venta.total.toFixed(2)}</TableCell>
                  <TableCell>
                    <EstadoBadge estado={venta.estado} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onVerDetalle(venta)}
                        title="Ver detalle completo"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleImprimir(venta)}
                        title="Imprimir documento"
                      >
                        <Printer className="h-4 w-4" />
                      </Button>
                      {venta.estado === "confirmada" && rol?.nombre === "supervisor" && (
                        <Button variant="ghost" size="sm" onClick={() => handleAnularVenta(venta)} title="Anular venta">
                          <X className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {/* Modal de Anulación */}
      <Dialog open={!!ventaAnular} onOpenChange={() => setVentaAnular(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Anular Venta
            </DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. Se revertirá el stock y se ajustará la caja.
            </DialogDescription>
          </DialogHeader>
          {ventaAnular && (
            <div className="space-y-4">
              <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                <p>
                  <strong>Venta:</strong> {ventaAnular.numero_venta}
                </p>
                <p>
                  <strong>Total:</strong> S/ {ventaAnular.total.toFixed(2)}
                </p>
                <p>
                  <strong>Cliente:</strong> {clientes.find((c) => c.id_cliente === ventaAnular.id_cliente)?.nombre}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Motivo de anulación *</label>
                <Textarea
                  value={motivoAnulacion}
                  onChange={(e) => setMotivoAnulacion(e.target.value)}
                  placeholder="Ingrese el motivo de anulación (mínimo 10 caracteres)"
                  minLength={10}
                />
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setVentaAnular(null)
                    setMotivoAnulacion("")
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button variant="destructive" onClick={confirmarAnulacion} className="flex-1">
                  Anular Venta
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
