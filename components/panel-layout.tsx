"use client"

import type React from "react"

import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Store, CreditCard, User, LogOut, FileText } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface PanelLayoutProps {
  children: React.ReactNode
}

export function PanelLayout({ children }: PanelLayoutProps) {
  const { empleado, rol, sucursal, caja, logout } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header Superior */}
      <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="bg-primary rounded-lg p-2">
                  <Store className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">Sistema POS</h1>
                  <p className="text-sm text-muted-foreground">Punto de Venta</p>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{sucursal?.nombre}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{caja?.nombre}</span>
                  <Badge variant="secondary" className="text-xs">
                    {caja?.numero_caja}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium">{empleado?.nombre}</p>
                  <p className="text-xs text-muted-foreground capitalize">{rol?.nombre}</p>
                </div>
                <div className="bg-primary/10 rounded-full p-2">
                  <User className="h-4 w-4 text-primary" />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline ml-2">Salir</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navegación */}
      <nav className="border-b bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-1">
            <Link href="/panel">
              <Button
                variant="ghost"
                className="rounded-none border-b-2 border-transparent data-[active=true]:border-primary"
              >
                <Store className="h-4 w-4 mr-2" />
                Panel de Ventas
              </Button>
            </Link>
            <Link href="/ventas">
              <Button variant="ghost" className="rounded-none border-b-2 border-transparent hover:border-primary/50">
                <FileText className="h-4 w-4 mr-2" />
                Historial de Ventas
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Contenido Principal */}
      <main className="container mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
