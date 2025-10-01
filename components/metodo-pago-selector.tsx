"use client"

import { useVenta } from "@/contexts/venta-context"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { MetodoPago } from "@/lib/types"
import { CreditCard, DollarSign, MessageSquare } from "lucide-react"

const metodosPago: { value: MetodoPago; label: string }[] = [
  { value: "efectivo", label: "Efectivo" },
  { value: "tarjeta_debito", label: "Tarjeta de Débito" },
  { value: "tarjeta_credito", label: "Tarjeta de Crédito" },
  { value: "transferencia", label: "Transferencia Bancaria" },
  { value: "yape", label: "Yape" },
  { value: "plin", label: "Plin" },
]

export function MetodoPagoSelector() {
  const { metodoPago, setMetodoPago, montoRecibido, setMontoRecibido, observaciones, setObservaciones, total } =
    useVenta()

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-muted-foreground" />
          <Label>Método de Pago</Label>
        </div>
        <Select value={metodoPago} onValueChange={(value: MetodoPago) => setMetodoPago(value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {metodosPago.map((metodo) => (
              <SelectItem key={metodo.value} value={metodo.value}>
                {metodo.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {metodoPago === "efectivo" && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <Label>Monto Recibido</Label>
          </div>
          <Input
            type="number"
            step="0.01"
            min={total}
            value={montoRecibido || ""}
            onChange={(e) => setMontoRecibido(Number.parseFloat(e.target.value) || 0)}
            placeholder={`Mínimo: S/ ${total.toFixed(2)}`}
          />
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-muted-foreground" />
          <Label>Observaciones</Label>
        </div>
        <Textarea
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          placeholder="Observaciones adicionales (opcional)"
          maxLength={500}
        />
      </div>
    </div>
  )
}
