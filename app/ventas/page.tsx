"use client"

import { useState, useMemo } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { PanelLayout } from "@/components/panel-layout"
import { VentasFiltersComponent } from "@/components/ventas-filters"
import { VentasTable } from "@/components/ventas-table"
import { VentaDetalleModal } from "@/components/venta-detalle-modal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ventas, clientes, empleados, productos, sucursales, cajas, detallesVenta } from "@/lib/mock-data"
import { generarFacturaTXT, descargarDocumento } from "@/lib/document-generator"
import { FileText, Plus, Download } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export default function VentasPage() {
  const router = useRouter()
  const [filters, setFilters] = useState({
    fechaDesde: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Últimos 30 días
    fechaHasta: new Date().toISOString().split("T")[0],
    busqueda: "",
    clienteId: null,
    vendedorId: null,
    estado: "todos",
  })
  const [selectedVenta, setSelectedVenta] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Filtrar ventas
  const ventasFiltradas = useMemo(() => {
    return ventas.filter((venta) => {
      // Filtro por fecha
      const fechaVenta = new Date(venta.fecha).toISOString().split("T")[0]
      if (fechaVenta < filters.fechaDesde || fechaVenta > filters.fechaHasta) {
        return false
      }

      // Filtro por búsqueda (número de venta, DNI cliente, nombre cliente)
      if (filters.busqueda) {
        const cliente = clientes.find((c) => c.id_cliente === venta.id_cliente)
        const searchTerm = filters.busqueda.toLowerCase()
        const matchesNumero = venta.numero_venta.toLowerCase().includes(searchTerm)
        const matchesDni = cliente?.dni.toLowerCase().includes(searchTerm)
        const matchesNombre = cliente?.nombre.toLowerCase().includes(searchTerm)

        if (!matchesNumero && !matchesDni && !matchesNombre) {
          return false
        }
      }

      // Filtro por cliente
      if (filters.clienteId && venta.id_cliente !== filters.clienteId) {
        return false
      }

      // Filtro por vendedor
      if (filters.vendedorId && venta.id_empleado !== filters.vendedorId) {
        return false
      }

      // Filtro por estado
      if (filters.estado !== "todos" && venta.estado !== filters.estado) {
        return false
      }

      return true
    })
  }, [filters])

  // Paginación
  const totalPages = Math.ceil(ventasFiltradas.length / itemsPerPage)
  const ventasPaginadas = ventasFiltradas.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const handleExportExcel = () => {
    const opcion = confirm(
      "¿Qué tipo de reporte desea generar?\n\nAceptar = Reporte General (resumen)\nCancelar = Reporte Detallado (completo)",
    )

    if (opcion) {
      // Reporte General
      const reporteGeneral = ventasFiltradas.map((venta, index) => {
        const cliente = clientes.find((c) => c.id_cliente === venta.id_cliente)
        const empleado = empleados.find((e) => e.id_empleado === venta.id_empleado)

        return {
          "N°": index + 1,
          "Código Venta": venta.numero_venta,
          Fecha: new Date(venta.fecha).toLocaleDateString("es-PE"),
          Cliente: cliente?.nombre || "",
          Vendedor: empleado?.nombre || "",
          Total: venta.total,
          Estado: venta.estado,
        }
      })

      const contenidoGeneral = `REPORTE GENERAL DE VENTAS
=======================================
Período: ${filters.fechaDesde} al ${filters.fechaHasta}
Total de ventas: ${ventasFiltradas.length}
Generado: ${new Date().toLocaleString("es-PE")}
=======================================

${reporteGeneral
  .map(
    (venta) =>
      `${venta["N°"]}. ${venta["Código Venta"]} - ${venta.Fecha}
Cliente: ${venta.Cliente}
Vendedor: ${venta.Vendedor}
Total: S/ ${venta.Total.toFixed(2)}
Estado: ${venta.Estado.toUpperCase()}
---------------------------------------`,
  )
  .join("\n")}

=======================================
RESUMEN:
Total de ventas: ${ventasFiltradas.length}
Monto total: S/ ${ventasFiltradas.reduce((sum, v) => sum + v.total, 0).toFixed(2)}
=======================================`

      descargarDocumento(contenidoGeneral, `Reporte_General_Ventas_${new Date().toISOString().split("T")[0]}.txt`)
      toast.success("Reporte general exportado exitosamente")
    } else {
      // Reporte Detallado
      let reporteDetallado = `REPORTE DETALLADO DE VENTAS
=======================================
Período: ${filters.fechaDesde} al ${filters.fechaHasta}
Total de ventas: ${ventasFiltradas.length}
Generado: ${new Date().toLocaleString("es-PE")}
=======================================

`

      ventasFiltradas.forEach((venta, index) => {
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

        reporteDetallado += `VENTA ${index + 1}:\n`
        reporteDetallado += generarFacturaTXT(ventaCompleta)
        reporteDetallado += "\n\n"
      })

      reporteDetallado += `=======================================
RESUMEN FINAL:
Total de ventas: ${ventasFiltradas.length}
Monto total: S/ ${ventasFiltradas.reduce((sum, v) => sum + v.total, 0).toFixed(2)}
=======================================`

      descargarDocumento(reporteDetallado, `Reporte_Detallado_Ventas_${new Date().toISOString().split("T")[0]}.txt`)
      toast.success("Reporte detallado exportado exitosamente")
    }
  }

  return (
    <ProtectedRoute>
      <PanelLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <FileText className="h-6 w-6" />
                Historial de Ventas
              </h1>
              <p className="text-muted-foreground">Gestiona y consulta todas las ventas realizadas</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleExportExcel} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Exportar Reporte
              </Button>
              <Button onClick={() => router.push("/panel")}>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Venta
              </Button>
            </div>
          </div>

          {/* Filtros */}
          <VentasFiltersComponent filters={filters} onFiltersChange={setFilters} />

          {/* Tabla de Ventas */}
          <Card>
            <CardHeader>
              <CardTitle>
                Ventas Encontradas ({ventasFiltradas.length})
                {ventasFiltradas.length !== ventas.length && (
                  <span className="text-sm font-normal text-muted-foreground ml-2">de {ventas.length} total</span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {ventasFiltradas.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No hay registros en el sistema</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Realiza tu primera venta para comenzar a ver el historial
                  </p>
                  <Button onClick={() => router.push("/panel")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nueva Venta
                  </Button>
                </div>
              ) : (
                <>
                  <VentasTable
                    ventas={ventasPaginadas}
                    onVerDetalle={setSelectedVenta}
                    currentPage={currentPage}
                    itemsPerPage={itemsPerPage}
                  />

                  {/* Paginación */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6">
                      <p className="text-sm text-muted-foreground">
                        Mostrando {(currentPage - 1) * itemsPerPage + 1} -{" "}
                        {Math.min(currentPage * itemsPerPage, ventasFiltradas.length)} de {ventasFiltradas.length}{" "}
                        resultados
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                          disabled={currentPage === 1}
                        >
                          Anterior
                        </Button>
                        <span className="text-sm">
                          Página {currentPage} de {totalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                          disabled={currentPage === totalPages}
                        >
                          Siguiente
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Modal de Detalle */}
        {selectedVenta && <VentaDetalleModal venta={selectedVenta} onClose={() => setSelectedVenta(null)} />}
      </PanelLayout>
    </ProtectedRoute>
  )
}
