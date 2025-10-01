"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { PanelLayout } from "@/components/panel-layout"
import { ProductSearch } from "@/components/product-search"
import { CarritoTable } from "@/components/carrito-table"
import { VentaResumen } from "@/components/venta-resumen"
import { ClienteSelector } from "@/components/cliente-selector"
import { MetodoPagoSelector } from "@/components/metodo-pago-selector"
import { VentaActions } from "@/components/venta-actions"
import { KeyboardShortcuts } from "@/components/keyboard-shortcuts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ShoppingCart, Package } from "lucide-react"

export default function PanelPage() {
  return (
    <ProtectedRoute>
      <PanelLayout>
        <KeyboardShortcuts />
        <div className="flex flex-col lg:flex-row gap-6 h-full">
          {/* Columna Izquierda - Productos y Carrito (70%) */}
          <div className="flex-1 lg:w-[70%] space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Productos en Venta
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ProductSearch />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Carrito de Compras
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CarritoTable />
              </CardContent>
            </Card>
          </div>

          {/* Columna Derecha - Información de Venta (30%) */}
          <div className="lg:w-[30%] space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Información de Venta</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Fecha</p>
                  <p className="font-medium">
                    {new Date().toLocaleDateString("es-PE", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <Separator />

                <ClienteSelector />

                <Separator />

                <MetodoPagoSelector />
              </CardContent>
            </Card>

            <VentaResumen />

            <VentaActions />
          </div>
        </div>
      </PanelLayout>
    </ProtectedRoute>
  )
}
