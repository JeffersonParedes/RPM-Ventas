"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { clientes, empleados } from "@/lib/mock-data"
import type { EstadoVenta } from "@/lib/types"
import { Search, Filter, RotateCcw } from "lucide-react"

interface VentasFiltersProps {
  filters: {
    fechaDesde: string
    fechaHasta: string
    busqueda: string
    clienteId: number | null
    vendedorId: number | null
    estado: EstadoVenta | "todos"
  }
  onFiltersChange: (filters: any) => void
}

export function VentasFiltersComponent({ filters, onFiltersChange }: VentasFiltersProps) {
  const handleFilterChange = (key: string, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    })
  }

  const limpiarFiltros = () => {
    onFiltersChange({
      fechaDesde: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      fechaHasta: new Date().toISOString().split("T")[0],
      busqueda: "",
      clienteId: null,
      vendedorId: null,
      estado: "todos",
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Filtros de Búsqueda
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Fechas */}
          <div className="space-y-2">
            <Label>Desde</Label>
            <Input
              type="date"
              value={filters.fechaDesde}
              onChange={(e) => handleFilterChange("fechaDesde", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Hasta</Label>
            <Input
              type="date"
              value={filters.fechaHasta}
              onChange={(e) => handleFilterChange("fechaHasta", e.target.value)}
            />
          </div>

          {/* Búsqueda */}
          <div className="space-y-2">
            <Label>Buscar</Label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                value={filters.busqueda}
                onChange={(e) => handleFilterChange("busqueda", e.target.value)}
                placeholder="Código, DNI o nombre..."
                className="pl-10"
              />
            </div>
          </div>

          {/* Cliente */}
          <div className="space-y-2">
            <Label>Cliente</Label>
            <Select
              value={filters.clienteId?.toString() || "todos"}
              onValueChange={(value) =>
                handleFilterChange("clienteId", value === "todos" ? null : Number.parseInt(value))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los clientes</SelectItem>
                {clientes.map((cliente) => (
                  <SelectItem key={cliente.id_cliente} value={cliente.id_cliente.toString()}>
                    {cliente.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Vendedor */}
          <div className="space-y-2">
            <Label>Vendedor</Label>
            <Select
              value={filters.vendedorId?.toString() || "todos"}
              onValueChange={(value) =>
                handleFilterChange("vendedorId", value === "todos" ? null : Number.parseInt(value))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los vendedores</SelectItem>
                {empleados.map((empleado) => (
                  <SelectItem key={empleado.id_empleado} value={empleado.id_empleado.toString()}>
                    {empleado.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Estado */}
          <div className="space-y-2">
            <Label>Estado</Label>
            <Select value={filters.estado} onValueChange={(value) => handleFilterChange("estado", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los estados</SelectItem>
                <SelectItem value="confirmada">Confirmada</SelectItem>
                <SelectItem value="pendiente">Pendiente</SelectItem>
                <SelectItem value="anulada">Anulada</SelectItem>
                <SelectItem value="cancelada">Cancelada</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={limpiarFiltros}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Limpiar Filtros
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
