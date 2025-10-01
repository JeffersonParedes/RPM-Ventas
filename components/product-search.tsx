"use client"

import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { productos, inventario } from "@/lib/mock-data"
import { useVenta } from "@/contexts/venta-context"
import { Search, Barcode, Plus } from "lucide-react"
import { debounce } from "lodash"

export function ProductSearch() {
  const { agregarProducto } = useVenta()
  const [query, setQuery] = useState("")
  const [barcodeQuery, setBarcodeQuery] = useState("")
  const [results, setResults] = useState<any[]>([])
  const [isOpen, setIsOpen] = useState(false)

  const obtenerStock = (idProducto: number): number => {
    const inv = inventario.find((i) => i.id_producto === idProducto && i.id_almacen === 1)
    return inv ? inv.stock_actual : 0
  }

  const handleSearch = useMemo(
    () =>
      debounce((value: string) => {
        if (value.length < 2) {
          setResults([])
          setIsOpen(false)
          return
        }

        const filtered = productos
          .filter(
            (p) =>
              p.activo &&
              (p.nombre.toLowerCase().includes(value.toLowerCase()) ||
                p.codigo.toLowerCase().includes(value.toLowerCase()) ||
                p.codigo_barras.includes(value)),
          )
          .slice(0, 5)

        setResults(filtered)
        setIsOpen(true)
      }, 300),
    [],
  )

  const handleBarcodeSearch = (barcode: string) => {
    if (barcode.length < 3) return

    const producto = productos.find((p) => p.activo && p.codigo_barras === barcode)

    if (producto) {
      agregarProducto(producto, 1)
      setBarcodeQuery("")
    }
  }

  const handleProductSelect = (producto: any) => {
    agregarProducto(producto, 1)
    setQuery("")
    setResults([])
    setIsOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Búsqueda por nombre/código */}
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                handleSearch(e.target.value)
              }}
              placeholder="Buscar producto..."
              className="pl-10"
            />
          </div>

          {isOpen && results.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-card border rounded-lg shadow-lg max-h-60 overflow-auto">
              {results.map((producto) => (
                <button
                  key={producto.id_producto}
                  onClick={() => handleProductSelect(producto)}
                  className="w-full px-4 py-3 text-left hover:bg-muted border-b last:border-b-0 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{producto.nombre}</p>
                      <p className="text-xs text-muted-foreground">Código: {producto.codigo}</p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-semibold text-sm">S/ {producto.precio.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">Stock: {obtenerStock(producto.id_producto)}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Búsqueda por código de barras */}
        <div className="relative">
          <div className="relative">
            <Barcode className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              value={barcodeQuery}
              onChange={(e) => setBarcodeQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleBarcodeSearch(barcodeQuery)
                }
              }}
              placeholder="Código de barras"
              className="pl-10"
            />
          </div>
        </div>
      </div>

      <Button
        variant="outline"
        className="w-full bg-transparent"
        onClick={() => {
          // Funcionalidad futura para agregar producto manualmente
        }}
      >
        <Plus className="h-4 w-4 mr-2" />
        Agregar Producto Manualmente
      </Button>
    </div>
  )
}
