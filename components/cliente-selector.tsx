"use client"

import { useState } from "react"
import { useVenta } from "@/contexts/venta-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { clientes } from "@/lib/mock-data"
import type { Cliente } from "@/lib/types"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { registroClienteSchema, type RegistroClienteFormData } from "@/lib/validations"
import { toast } from "sonner"
import { User, Plus } from "lucide-react"

export function ClienteSelector() {
  const { cliente, setCliente } = useVenta()
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const form = useForm<RegistroClienteFormData>({
    resolver: zodResolver(registroClienteSchema),
    defaultValues: {
      nombre: "",
      dni: "",
      telefono: "",
      correo: "",
    },
  })

  const onSubmit = (data: RegistroClienteFormData) => {
    // Verificar que el DNI no exista si se proporciona
    if (data.dni && clientes.some((c) => c.dni === data.dni)) {
      toast.error("Este DNI ya está registrado")
      return
    }

    // Crear nuevo cliente
    const nuevoClienteId = Math.max(...clientes.map((c) => c.id_cliente)) + 1
    const nuevoCliente: Cliente = {
      id_cliente: nuevoClienteId,
      nombre: data.nombre,
      dni: data.dni || "",
      correo: data.correo || "",
      telefono: data.telefono || "",
      direccion: "",
      segmento: "ocasional",
      canal_origen: "tienda",
      es_publico_general: false,
      fecha_primera_compra: new Date(),
      fecha_registro: new Date(),
      activo: true,
    }

    clientes.push(nuevoCliente)
    setCliente(nuevoCliente)
    setIsDialogOpen(false)
    form.reset()
    toast.success("Cliente registrado exitosamente")
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <User className="h-4 w-4 text-muted-foreground" />
        <Label>Cliente</Label>
      </div>

      <Select
        value={cliente.id_cliente.toString()}
        onValueChange={(value) => {
          const clienteSeleccionado = clientes.find((c) => c.id_cliente === Number.parseInt(value))
          if (clienteSeleccionado) {
            setCliente(clienteSeleccionado)
          }
        }}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {clientes.map((c) => (
            <SelectItem key={c.id_cliente} value={c.id_cliente.toString()}>
              <div className="flex flex-col">
                <span>{c.nombre}</span>
                {c.dni && <span className="text-xs text-muted-foreground">DNI: {c.dni}</span>}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="w-full bg-transparent">
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Cliente
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Nuevo Cliente</DialogTitle>
            <DialogDescription>Completa los datos del cliente. Solo el nombre es obligatorio.</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cliente-nombre">Nombre Completo *</Label>
              <Input
                id="cliente-nombre"
                placeholder="Juan Pérez García"
                {...form.register("nombre")}
                error={form.formState.errors.nombre?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cliente-dni">DNI</Label>
              <Input
                id="cliente-dni"
                placeholder="12345678"
                maxLength={8}
                {...form.register("dni")}
                error={form.formState.errors.dni?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cliente-telefono">Teléfono</Label>
              <Input
                id="cliente-telefono"
                placeholder="987654321"
                maxLength={9}
                {...form.register("telefono")}
                error={form.formState.errors.telefono?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cliente-correo">Correo</Label>
              <Input
                id="cliente-correo"
                type="email"
                placeholder="cliente@email.com"
                {...form.register("correo")}
                error={form.formState.errors.correo?.message}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                Cancelar
              </Button>
              <Button type="submit" className="flex-1">
                Guardar Cliente
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
