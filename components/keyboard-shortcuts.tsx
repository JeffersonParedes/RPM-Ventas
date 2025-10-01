"use client"

import { useEffect } from "react"
import { useVenta } from "@/contexts/venta-context"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export function KeyboardShortcuts() {
  const { limpiarCarrito, registrarVenta } = useVenta()
  const router = useRouter()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl/Cmd + N - Nueva venta
      if ((event.ctrlKey || event.metaKey) && event.key === "n") {
        event.preventDefault()
        limpiarCarrito()
        toast.success("Nueva venta iniciada")
      }

      // Ctrl/Cmd + S - Guardar venta
      if ((event.ctrlKey || event.metaKey) && event.key === "s") {
        event.preventDefault()
        // Aquí podrías llamar a registrarVenta() con validaciones
        toast.info("Atajo: Ctrl+S para guardar venta")
      }

      // Ctrl/Cmd + H - Ir a historial
      if ((event.ctrlKey || event.metaKey) && event.key === "h") {
        event.preventDefault()
        router.push("/ventas")
      }

      // F1 - Ayuda
      if (event.key === "F1") {
        event.preventDefault()
        toast.info("Atajos: Ctrl+N (Nueva venta), Ctrl+H (Historial), F1 (Ayuda)")
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [limpiarCarrito, router])

  return null // Este componente no renderiza nada visible
}
