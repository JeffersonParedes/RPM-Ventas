"use client"

import { Badge } from "@/components/ui/badge"
import type { EstadoVenta } from "@/lib/types"
import { CheckCircle, Clock, XCircle, Ban } from "lucide-react"

interface EstadoBadgeProps {
  estado: EstadoVenta
}

export function EstadoBadge({ estado }: EstadoBadgeProps) {
  const config = {
    confirmada: {
      label: "Confirmada",
      icon: CheckCircle,
      className: "bg-success/10 text-success hover:bg-success/20",
    },
    pendiente: {
      label: "Pendiente",
      icon: Clock,
      className: "bg-warning/10 text-warning hover:bg-warning/20",
    },
    anulada: {
      label: "Anulada",
      icon: XCircle,
      className: "bg-destructive/10 text-destructive hover:bg-destructive/20",
    },
    cancelada: {
      label: "Cancelada",
      icon: Ban,
      className: "bg-muted text-muted-foreground hover:bg-muted/80",
    },
  }

  const { label, icon: Icon, className } = config[estado]

  return (
    <Badge variant="secondary" className={`flex items-center gap-1 ${className}`}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  )
}
