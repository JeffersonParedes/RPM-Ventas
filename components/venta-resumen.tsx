"use client"

import { useVenta } from "@/contexts/venta-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Calculator } from "lucide-react"

export function VentaResumen() {
  const { subtotal, impuestos, total, cambio, metodoPago } = useVenta()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Resumen de Pago
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal:</span>
          <span className="font-medium">S/ {subtotal.toFixed(2)}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">IGV (18%):</span>
          <span className="font-medium">S/ {impuestos.toFixed(2)}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Descuento:</span>
          <span className="font-medium">S/ 0.00</span>
        </div>

        <Separator />

        <div className="flex justify-between text-lg font-bold">
          <span>TOTAL A PAGAR:</span>
          <span className="text-primary">S/ {total.toFixed(2)}</span>
        </div>

        {metodoPago === "efectivo" && cambio > 0 && (
          <>
            <Separator />
            <div className="flex justify-between text-md text-success">
              <span>Cambio:</span>
              <span className="font-semibold">S/ {cambio.toFixed(2)}</span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
