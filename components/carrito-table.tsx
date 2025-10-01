"use client"

import { useVenta } from "@/contexts/venta-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react"

export function CarritoTable() {
  const { carrito, actualizarCantidad, eliminarProducto } = useVenta()

  if (carrito.length === 0) {
    return (
      <div className="text-center py-12">
        <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Carrito vacío</p>
        <p className="text-sm text-muted-foreground">Agrega productos para comenzar</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Producto</TableHead>
              <TableHead className="text-center">Cantidad</TableHead>
              <TableHead className="text-right">Precio</TableHead>
              <TableHead className="text-right">Subtotal</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {carrito.map((producto) => (
              <TableRow key={producto.id_producto}>
                <TableCell className="font-mono text-sm">{producto.codigo}</TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{producto.nombre}</p>
                    <p className="text-xs text-muted-foreground">Stock: {producto.stock_disponible}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => actualizarCantidad(producto.id_producto, producto.cantidad - 1)}
                      disabled={producto.cantidad <= 1}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <Input
                      type="number"
                      value={producto.cantidad}
                      onChange={(e) => {
                        const nuevaCantidad = Number.parseInt(e.target.value) || 1
                        actualizarCantidad(producto.id_producto, nuevaCantidad)
                      }}
                      className="w-16 text-center"
                      min="1"
                      max={producto.stock_disponible}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => actualizarCantidad(producto.id_producto, producto.cantidad + 1)}
                      disabled={producto.cantidad >= producto.stock_disponible}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">S/ {producto.precio_unitario.toFixed(2)}</TableCell>
                <TableCell className="text-right font-semibold">S/ {producto.subtotal.toFixed(2)}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => eliminarProducto(producto.id_producto)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="text-sm text-muted-foreground">Productos agregados: {carrito.length}</div>
    </div>
  )
}
