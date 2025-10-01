"use client"

import { useState } from "react"
import { useVenta } from "@/contexts/venta-context"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CheckCircle, RotateCcw, X, AlertTriangle, Printer } from "lucide-react"
import { generarTicketTXT, generarFacturaTXT, imprimirDocumento } from "@/lib/document-generator"
import { clientes, empleados, sucursales, cajas, productos } from "@/lib/mock-data"
import { toast } from "sonner"

export function VentaActions() {
  const { carrito, total, metodoPago, montoRecibido, cambio, cliente, registrarVenta, limpiarCarrito } = useVenta()

  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false)
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false)
  const [isAnularDialogOpen, setIsAnularDialogOpen] = useState(false)
  const [motivoAnulacion, setMotivoAnulacion] = useState("")
  const [ventaRegistrada, setVentaRegistrada] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  const puedeRegistrarVenta = () => {
    if (carrito.length === 0) return false
    if (metodoPago === "efectivo" && montoRecibido < total) return false
    return true
  }

  const handleRegistrarVenta = () => {
    if (!puedeRegistrarVenta()) {
      if (carrito.length === 0) {
        toast.error("Debe agregar al menos un producto")
      } else if (metodoPago === "efectivo" && montoRecibido < total) {
        toast.error("Monto recibido insuficiente")
      }
      return
    }
    setIsConfirmDialogOpen(true)
  }

  const confirmarVenta = async () => {
    setIsLoading(true)
    try {
      const venta = await registrarVenta()
      setVentaRegistrada(venta)
      setIsConfirmDialogOpen(false)
      setIsSuccessDialogOpen(true)
      toast.success("Venta registrada exitosamente")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al registrar venta")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLimpiar = () => {
    if (carrito.length === 0) return

    if (confirm("¿Seguro que desea limpiar la venta actual?")) {
      limpiarCarrito()
      toast.success("Carrito limpiado")
    }
  }

  const handleAnular = () => {
    if (carrito.length === 0) return
    setIsAnularDialogOpen(true)
  }

  const confirmarAnulacion = () => {
    if (motivoAnulacion.trim().length < 10) {
      toast.error("El motivo debe tener al menos 10 caracteres")
      return
    }

    limpiarCarrito()
    setIsAnularDialogOpen(false)
    setMotivoAnulacion("")
    toast.success("Venta anulada")
  }

  const handleNuevaVenta = () => {
    limpiarCarrito()
    setIsSuccessDialogOpen(false)
    setVentaRegistrada(null)
  }

  const handleImprimirTicket = () => {
    if (!ventaRegistrada) return

    const clienteCompleto = clientes.find((c) => c.id_cliente === ventaRegistrada.id_cliente)
    const empleadoCompleto = empleados.find((e) => e.id_empleado === ventaRegistrada.id_empleado)
    const sucursalCompleta = sucursales.find((s) => s.id_sucursal === ventaRegistrada.id_sucursal)
    const cajaCompleta = cajas.find((c) => c.id_caja === ventaRegistrada.id_caja)

    const detallesCompletos = carrito.map((item) => ({
      id_detalle: Math.random(),
      id_venta: ventaRegistrada.id_venta,
      id_producto: item.id_producto,
      cantidad: item.cantidad,
      precio_unitario: item.precio_unitario,
      descuento_linea: 0,
      subtotal: item.subtotal,
      producto: productos.find((p) => p.id_producto === item.id_producto),
    }))

    const ventaCompleta = {
      venta: ventaRegistrada,
      cliente: clienteCompleto,
      empleado: empleadoCompleto,
      sucursal: sucursalCompleta,
      caja: cajaCompleta,
      detalles: detallesCompletos,
    }

    const ticket = generarTicketTXT(ventaCompleta)
    imprimirDocumento(ticket)
    toast.success("Ticket enviado a impresión")
  }

  const handleImprimirFactura = () => {
    if (!ventaRegistrada) return

    const clienteCompleto = clientes.find((c) => c.id_cliente === ventaRegistrada.id_cliente)
    const empleadoCompleto = empleados.find((e) => e.id_empleado === ventaRegistrada.id_empleado)
    const sucursalCompleta = sucursales.find((s) => s.id_sucursal === ventaRegistrada.id_sucursal)
    const cajaCompleta = cajas.find((c) => c.id_caja === ventaRegistrada.id_caja)

    const detallesCompletos = carrito.map((item) => ({
      id_detalle: Math.random(),
      id_venta: ventaRegistrada.id_venta,
      id_producto: item.id_producto,
      cantidad: item.cantidad,
      precio_unitario: item.precio_unitario,
      descuento_linea: 0,
      subtotal: item.subtotal,
      producto: productos.find((p) => p.id_producto === item.id_producto),
    }))

    const ventaCompleta = {
      venta: ventaRegistrada,
      cliente: clienteCompleto,
      empleado: empleadoCompleto,
      sucursal: sucursalCompleta,
      caja: cajaCompleta,
      detalles: detallesCompletos,
    }

    const factura = generarFacturaTXT(ventaCompleta)
    imprimirDocumento(factura)
    toast.success("Factura enviada a impresión")
  }

  return (
    <>
      <div className="space-y-3">
        <Button
          onClick={handleRegistrarVenta}
          disabled={!puedeRegistrarVenta()}
          className="w-full bg-success hover:bg-success/90 text-success-foreground"
          size="lg"
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Registrar Venta
        </Button>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={handleLimpiar} disabled={carrito.length === 0}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Limpiar
          </Button>

          <Button variant="destructive" onClick={handleAnular} disabled={carrito.length === 0}>
            <X className="h-4 w-4 mr-2" />
            Anular
          </Button>
        </div>
      </div>

      {/* Modal de Confirmación */}
      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              Confirmar Venta
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-muted/50 p-4 rounded-lg space-y-2">
              <p>
                <strong>Total:</strong> S/ {total.toFixed(2)}
              </p>
              <p>
                <strong>Cliente:</strong> {cliente.nombre}
              </p>
              <p>
                <strong>Método:</strong> {metodoPago}
              </p>
              {metodoPago === "efectivo" && (
                <p>
                  <strong>Cambio:</strong> S/ {cambio.toFixed(2)}
                </p>
              )}
            </div>
            <p className="text-sm text-muted-foreground">¿Desea confirmar la venta?</p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsConfirmDialogOpen(false)} className="flex-1">
                Cancelar
              </Button>
              <Button onClick={confirmarVenta} disabled={isLoading} className="flex-1">
                {isLoading ? "Procesando..." : "Confirmar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isSuccessDialogOpen} onOpenChange={setIsSuccessDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              Venta Realizada
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-center text-muted-foreground">
              La venta se realizó con éxito. ¿Que desea hacer a continuación?
            </p>
            {ventaRegistrada && (
              <div className="bg-success/10 p-4 rounded-lg space-y-2">
                <p>
                  <strong>N° Venta:</strong> {ventaRegistrada.numero_venta}
                </p>
                <p>
                  <strong>Total:</strong> S/ {ventaRegistrada.total.toFixed(2)}
                </p>
                {ventaRegistrada.cambio > 0 && (
                  <p>
                    <strong>Cambio:</strong> S/ {ventaRegistrada.cambio.toFixed(2)}
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={handleImprimirTicket} className="flex-1 bg-transparent">
                <Printer className="h-4 w-4 mr-2" />
                Imprimir ticket de venta
              </Button>
              <Button variant="outline" onClick={handleImprimirFactura} className="flex-1 bg-transparent">
                <Printer className="h-4 w-4 mr-2" />
                Imprimir factura de venta
              </Button>
            </div>
            <Button onClick={handleNuevaVenta} className="w-full">
              Nueva Venta
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Anulación */}
      <Dialog open={isAnularDialogOpen} onOpenChange={setIsAnularDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Anular Venta en Proceso
            </DialogTitle>
            <DialogDescription>
              Esta acción limpiará el carrito actual. Ingrese el motivo de anulación.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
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
                  setIsAnularDialogOpen(false)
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
        </DialogContent>
      </Dialog>
    </>
  )
}
