"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { EstadoBadge } from "@/components/estado-badge"
import { clientes, empleados, detallesVenta, productos, sucursales, cajas } from "@/lib/mock-data"
import { generarTicketTXT, generarFacturaTXT, descargarDocumento, imprimirDocumento } from "@/lib/document-generator"
import type { Venta } from "@/lib/types"
import { X, Printer, Download, ExternalLink } from "lucide-react"
import { toast } from "sonner"

interface VentaDetalleModalProps {
  venta: Venta
  onClose: () => void
}

export function VentaDetalleModal({ venta, onClose }: VentaDetalleModalProps) {
  const cliente = clientes.find((c) => c.id_cliente === venta.id_cliente)
  const empleado = empleados.find((e) => e.id_empleado === venta.id_empleado)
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
    empleado,
    sucursal,
    caja,
    detalles,
  }

  const handleImprimirTicket = () => {
    const ticket = generarTicketTXT(ventaCompleta)
    imprimirDocumento(ticket)
    toast.success("Ticket enviado a impresión")
  }

  const handleImprimirFactura = () => {
    const factura = generarFacturaTXT(ventaCompleta)
    imprimirDocumento(factura)
    toast.success("Factura enviada a impresión")
  }

  const handleDescargarTicket = () => {
    const ticket = generarTicketTXT(ventaCompleta)
    const nombreArchivo = `Ticket_${venta.numero_venta}_${new Date().toISOString().split("T")[0]}.txt`
    descargarDocumento(ticket, nombreArchivo)
    toast.success("Ticket descargado exitosamente")
  }

  const handleDescargarFactura = () => {
    const factura = generarFacturaTXT(ventaCompleta)
    const nombreArchivo = `Factura_${venta.numero_venta}_${new Date().toISOString().split("T")[0]}.txt`
    descargarDocumento(factura, nombreArchivo)
    toast.success("Factura descargada exitosamente")
  }

  const handleAbrirEnNuevaVentana = () => {
    const ticket = generarTicketTXT(ventaCompleta)
    const ventana = window.open("", "_blank")
    if (ventana) {
      ventana.document.write(`
        <html>
          <head>
            <title>Detalle de Venta - ${venta.numero_venta}</title>
            <style>
              body { 
                font-family: 'Courier New', monospace; 
                font-size: 12px; 
                line-height: 1.4;
                margin: 20px;
                white-space: pre-wrap;
                background: #f5f5f5;
              }
              .container {
                background: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                max-width: 800px;
                margin: 0 auto;
              }
              .actions {
                margin-bottom: 20px;
                text-align: center;
              }
              .btn {
                background: #007bff;
                color: white;
                border: none;
                padding: 8px 16px;
                margin: 0 5px;
                border-radius: 4px;
                cursor: pointer;
              }
              .btn:hover { background: #0056b3; }
              @media print {
                .actions { display: none; }
                body { margin: 0; background: white; }
                .container { box-shadow: none; margin: 0; }
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="actions">
                <button class="btn" onclick="window.print()">🖨️ Imprimir</button>
                <button class="btn" onclick="window.close()">❌ Cerrar</button>
              </div>
              <div>${ticket}</div>
            </div>
          </body>
        </html>
      `)
      ventana.document.close()
    }
    toast.success("Detalle abierto en nueva ventana")
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Detalle de Venta - {venta.numero_venta}</span>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 p-4 bg-muted/30 rounded-lg">
            <Button
              variant="outline"
              onClick={handleAbrirEnNuevaVentana}
              className="flex-1 min-w-[140px] bg-transparent"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Nueva Ventana
            </Button>
            <Button variant="outline" onClick={handleImprimirTicket} className="flex-1 min-w-[140px] bg-transparent">
              <Printer className="h-4 w-4 mr-2" />
              Imprimir Ticket
            </Button>
            <Button variant="outline" onClick={handleImprimirFactura} className="flex-1 min-w-[140px] bg-transparent">
              <Printer className="h-4 w-4 mr-2" />
              Imprimir Factura
            </Button>
            <Button variant="outline" onClick={handleDescargarTicket} className="flex-1 min-w-[140px] bg-transparent">
              <Download className="h-4 w-4 mr-2" />
              Descargar Ticket
            </Button>
            <Button variant="outline" onClick={handleDescargarFactura} className="flex-1 min-w-[140px] bg-transparent">
              <Download className="h-4 w-4 mr-2" />
              Descargar Factura
            </Button>
          </div>

          {/* Información General */}
          <div className="bg-muted/30 p-4 rounded-lg">
            <h3 className="font-semibold mb-3">Información General</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p>
                  <strong>Número de Venta:</strong> {venta.numero_venta}
                </p>
                <p>
                  <strong>Tipo Comprobante:</strong>{" "}
                  <span className="capitalize bg-primary/10 px-2 py-1 rounded text-primary">
                    {venta.tipo_comprobante}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <strong>Estado:</strong> <EstadoBadge estado={venta.estado} />
                </p>
                <p>
                  <strong>Fecha y Hora:</strong> {new Date(venta.fecha).toLocaleString("es-PE")}
                </p>
              </div>
              <div>
                <p>
                  <strong>Cliente:</strong> {cliente?.nombre}
                </p>
                {cliente?.dni && (
                  <p>
                    <strong>DNI:</strong> {cliente.dni}
                  </p>
                )}
                {cliente?.telefono && (
                  <p>
                    <strong>Teléfono:</strong> {cliente.telefono}
                  </p>
                )}
                <p>
                  <strong>Vendedor:</strong> {empleado?.nombre}
                </p>
                <p>
                  <strong>Sucursal:</strong> {sucursal?.nombre}
                </p>
                <p>
                  <strong>Caja:</strong> {caja?.nombre}
                </p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p>
                    <strong>Método de Pago:</strong> <span className="capitalize">{venta.metodo_pago}</span>
                  </p>
                  {venta.metodo_pago === "efectivo" && (
                    <>
                      <p>
                        <strong>Monto Recibido:</strong> S/ {venta.monto_recibido.toFixed(2)}
                      </p>
                      <p>
                        <strong>Cambio:</strong> S/ {venta.cambio.toFixed(2)}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Productos Vendidos */}
          <div>
            <h3 className="font-semibold mb-3">Productos Vendidos</h3>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>N°</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead className="text-center">Cant.</TableHead>
                    <TableHead className="text-right">Precio</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detalles.map((detalle, index) => {
                    return (
                      <TableRow key={detalle.id_detalle}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-mono text-sm">{detalle.producto?.codigo}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{detalle.producto?.nombre}</p>
                            <p className="text-xs text-muted-foreground">{detalle.producto?.descripcion}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">{detalle.cantidad}</TableCell>
                        <TableCell className="text-right">S/ {detalle.precio_unitario.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-semibold">S/ {detalle.subtotal.toFixed(2)}</TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Resumen de Pago */}
          <div className="bg-muted/30 p-4 rounded-lg">
            <h3 className="font-semibold mb-3">Resumen de Pago</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>S/ {venta.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>IGV (18%):</span>
                <span>S/ {venta.impuestos.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Descuento:</span>
                <span>S/ {venta.descuentos.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>TOTAL PAGADO:</span>
                <span>S/ {venta.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Observaciones */}
          {venta.observaciones && (
            <div>
              <h3 className="font-semibold mb-2">Observaciones:</h3>
              <p className="text-sm bg-muted/30 p-3 rounded">{venta.observaciones}</p>
            </div>
          )}

          {/* Botones de Acción Inferiores */}
          <div className="flex gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cerrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
