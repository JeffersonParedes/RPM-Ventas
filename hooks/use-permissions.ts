"use client"

import { useAuth } from "@/contexts/auth-context"
import { useMemo } from "react"

export function usePermissions() {
  const { rol } = useAuth()

  const permisos = useMemo(() => {
    if (!rol) return {}

    try {
      return JSON.parse(rol.permisos)
    } catch {
      return {}
    }
  }, [rol])

  const hasPermission = (modulo: string, accion: string): boolean => {
    return permisos[modulo]?.includes(accion) || false
  }

  const canCreateVenta = hasPermission("ventas", "crear")
  const canEditVenta = hasPermission("ventas", "editar")
  const canAnularVenta = hasPermission("ventas", "anular")
  const canViewVenta = hasPermission("ventas", "ver")

  const canCreateProduct = hasPermission("productos", "crear")
  const canEditProduct = hasPermission("productos", "editar")
  const canDeleteProduct = hasPermission("productos", "eliminar")
  const canViewProduct = hasPermission("productos", "ver")

  const canViewReports = hasPermission("reportes", "ver")
  const canExportReports = hasPermission("reportes", "exportar")

  const isSupervisor = rol?.nombre === "supervisor"
  const isVendedor = rol?.nombre === "vendedor"

  return {
    hasPermission,
    canCreateVenta,
    canEditVenta,
    canAnularVenta,
    canViewVenta,
    canCreateProduct,
    canEditProduct,
    canDeleteProduct,
    canViewProduct,
    canViewReports,
    canExportReports,
    isSupervisor,
    isVendedor,
  }
}
