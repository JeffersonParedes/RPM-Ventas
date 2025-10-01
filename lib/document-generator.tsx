export interface VentaCompleta {
  venta: any
  cliente: any
  empleado: any
  sucursal: any
  caja: any
  detalles: any[]
}

export function generarTicketTXT(ventaCompleta: VentaCompleta): string {
  const { venta, cliente, empleado, sucursal, caja, detalles } = ventaCompleta

  const fecha = new Date(venta.fecha).toLocaleString("es-PE")

  let ticket = `
=======================================
           SISTEMA POS
=======================================
Sucursal: ${sucursal?.nombre || "N/A"}
Caja: ${caja?.nombre || "N/A"} - ${caja?.numero_caja || "N/A"}
Cajero: ${empleado?.nombre || "N/A"}

Fecha: ${fecha}
N° Venta: ${venta.numero_venta}
Tipo: ${venta.tipo_comprobante.toUpperCase()}
=======================================

CLIENTE: ${cliente?.nombre || "Cliente General"}
${cliente?.dni ? `DNI: ${cliente.dni}` : ""}
${cliente?.telefono ? `Tel: ${cliente.telefono}` : ""}

=======================================
PRODUCTOS VENDIDOS:
=======================================
`

  detalles.forEach((detalle: any, index: number) => {
    ticket += `${index + 1}. ${detalle.producto?.nombre || "Producto"}\n`
    ticket += `   Código: ${detalle.producto?.codigo || "N/A"}\n`
    ticket += `   Cant: ${detalle.cantidad} x S/ ${detalle.precio_unitario.toFixed(2)}\n`
    ticket += `   Subtotal: S/ ${detalle.subtotal.toFixed(2)}\n`
    ticket += `---------------------------------------\n`
  })

  ticket += `
=======================================
RESUMEN DE PAGO:
=======================================
Subtotal:        S/ ${venta.subtotal.toFixed(2)}
IGV (18%):       S/ ${venta.impuestos.toFixed(2)}
Descuento:       S/ ${venta.descuentos.toFixed(2)}
---------------------------------------
TOTAL:           S/ ${venta.total.toFixed(2)}

Método de Pago: ${venta.metodo_pago.toUpperCase()}
${
  venta.metodo_pago === "efectivo"
    ? `
Recibido:        S/ ${venta.monto_recibido.toFixed(2)}
Cambio:          S/ ${venta.cambio.toFixed(2)}
`
    : ""
}
=======================================
Estado: ${venta.estado.toUpperCase()}
${venta.observaciones ? `\nObservaciones: ${venta.observaciones}` : ""}

=======================================
        ¡GRACIAS POR SU COMPRA!
=======================================
`

  return ticket
}

export function generarFacturaTXT(ventaCompleta: VentaCompleta): string {
  const { venta, cliente, empleado, sucursal, caja, detalles } = ventaCompleta

  const fecha = new Date(venta.fecha).toLocaleString("es-PE")

  let factura = `
=======================================
           FACTURA ELECTRÓNICA
=======================================
SISTEMA POS - PUNTO DE VENTA
RUC: 20123456789

Sucursal: ${sucursal?.nombre || "N/A"}
Dirección: ${sucursal?.direccion || "N/A"}
Ciudad: ${sucursal?.ciudad || "N/A"}

=======================================
DATOS DE LA VENTA:
=======================================
N° Factura: ${venta.numero_venta}
Tipo Comprobante: ${venta.tipo_comprobante.toUpperCase()}
Fecha de Emisión: ${fecha}
Canal de Venta: ${venta.canal_venta?.toUpperCase() || "TIENDA"}

Caja: ${caja?.nombre || "N/A"} (${caja?.numero_caja || "N/A"})
Vendedor: ${empleado?.nombre || "N/A"}
DNI Vendedor: ${empleado?.dni || "N/A"}

=======================================
DATOS DEL CLIENTE:
=======================================
Cliente: ${cliente?.nombre || "Cliente General"}
${cliente?.dni ? `DNI/RUC: ${cliente.dni}` : ""}
${cliente?.correo ? `Email: ${cliente.correo}` : ""}
${cliente?.telefono ? `Teléfono: ${cliente.telefono}` : ""}
${cliente?.direccion ? `Dirección: ${cliente.direccion}` : ""}
Segmento: ${cliente?.segmento?.toUpperCase() || "GENERAL"}

=======================================
DETALLE DE PRODUCTOS:
=======================================
`

  let totalItems = 0
  detalles.forEach((detalle: any, index: number) => {
    totalItems += detalle.cantidad
    factura += `${String(index + 1).padStart(2, "0")}. ${detalle.producto?.nombre || "Producto"}\n`
    factura += `    Código: ${detalle.producto?.codigo || "N/A"}\n`
    factura += `    Código Barras: ${detalle.producto?.codigo_barras || "N/A"}\n`
    factura += `    Descripción: ${detalle.producto?.descripcion || "N/A"}\n`
    factura += `    Cantidad: ${detalle.cantidad}\n`
    factura += `    Precio Unit.: S/ ${detalle.precio_unitario.toFixed(2)}\n`
    factura += `    Descuento Línea: S/ ${detalle.descuento_linea?.toFixed(2) || "0.00"}\n`
    factura += `    Subtotal: S/ ${detalle.subtotal.toFixed(2)}\n`
    factura += `    ---------------------------------------\n`
  })

  factura += `
=======================================
RESUMEN FINANCIERO:
=======================================
Total Items: ${totalItems}
Total Productos: ${detalles.length}

Subtotal (Base Imponible): S/ ${venta.subtotal.toFixed(2)}
IGV (18%): S/ ${venta.impuestos.toFixed(2)}
Descuentos Aplicados: S/ ${venta.descuentos.toFixed(2)}
---------------------------------------
IMPORTE TOTAL: S/ ${venta.total.toFixed(2)}

=======================================
INFORMACIÓN DE PAGO:
=======================================
Método de Pago: ${venta.metodo_pago.toUpperCase()}
${
  venta.metodo_pago === "efectivo"
    ? `
Monto Recibido: S/ ${venta.monto_recibido.toFixed(2)}
Vuelto: S/ ${venta.cambio.toFixed(2)}
`
    : ""
}
Estado de Pago: ${venta.estado.toUpperCase()}

=======================================
INFORMACIÓN ADICIONAL:
=======================================
${venta.observaciones ? `Observaciones: ${venta.observaciones}\n` : ""}
Fecha de Vencimiento: ${fecha}
Moneda: Soles (PEN)

=======================================
TÉRMINOS Y CONDICIONES:
=======================================
- Esta factura es válida como comprobante de pago
- Conserve este documento para garantías
- Consultas: info@sistemapos.com
- Teléfono: (01) 123-4567

=======================================
        GRACIAS POR SU PREFERENCIA
=======================================
`

  return factura
}

export function descargarDocumento(contenido: string, nombreArchivo: string) {
  const blob = new Blob([contenido], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = nombreArchivo
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function imprimirDocumento(contenido: string) {
  const ventanaImpresion = window.open("", "_blank")
  if (ventanaImpresion) {
    ventanaImpresion.document.write(`
      <html>
        <head>
          <title>Imprimir Documento</title>
          <style>
            body { 
              font-family: 'Courier New', monospace; 
              font-size: 12px; 
              line-height: 1.2;
              margin: 20px;
              white-space: pre-wrap;
            }
            @media print {
              body { margin: 0; }
            }
          </style>
        </head>
        <body>${contenido}</body>
      </html>
    `)
    ventanaImpresion.document.close()
    ventanaImpresion.focus()
    ventanaImpresion.print()
  }
}
