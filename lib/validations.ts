import { z } from "zod"

export const loginSchema = z.object({
  usuario: z.string().min(1, "Usuario es requerido"),
  contraseña: z.string().min(1, "Contraseña es requerida"),
})

export const registroEmpleadoSchema = z.object({
  // Datos de acceso
  usuario: z
    .string()
    .min(4, "Mínimo 4 caracteres")
    .max(20, "Máximo 20 caracteres")
    .regex(/^[a-zA-Z0-9_]+$/, "Solo letras, números y guion bajo"),

  contraseña: z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[A-Z]/, "Debe contener al menos una mayúscula")
    .regex(/[0-9]/, "Debe contener al menos un número"),

  // Datos personales
  nombre: z
    .string()
    .min(3, "Mínimo 3 caracteres")
    .max(100, "Máximo 100 caracteres")
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, "Solo letras y espacios"),

  dni: z
    .string()
    .length(8, "DNI debe tener exactamente 8 dígitos")
    .regex(/^\d{8}$/, "DNI debe contener solo números"),

  correo: z.string().email("Correo electrónico inválido"),

  telefono: z
    .string()
    .length(9, "Teléfono debe tener 9 dígitos")
    .regex(/^9\d{8}$/, "Teléfono debe empezar con 9 y tener 9 dígitos"),

  direccion: z.string().min(10, "Mínimo 10 caracteres").max(150, "Máximo 150 caracteres"),

  // Datos laborales
  cargo: z.string().min(3, "Mínimo 3 caracteres").max(50, "Máximo 50 caracteres"),

  id_sucursal: z.number().positive("Debe seleccionar una sucursal"),

  id_rol: z.number().positive("Debe seleccionar un rol"),
})

export const registroClienteSchema = z.object({
  nombre: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),

  dni: z
    .string()
    .optional()
    .refine((val) => {
      if (!val) return true
      return /^\d{8}$/.test(val)
    }, "DNI debe tener 8 dígitos"),

  telefono: z
    .string()
    .optional()
    .refine((val) => {
      if (!val) return true
      return /^9\d{8}$/.test(val)
    }, "Teléfono debe empezar con 9 y tener 9 dígitos"),

  correo: z
    .string()
    .optional()
    .refine((val) => {
      if (!val) return true
      return z.string().email().safeParse(val).success
    }, "Correo electrónico inválido"),
})

export const ventaSchema = z.object({
  productos: z
    .array(
      z.object({
        id_producto: z.number(),
        cantidad: z.number().positive("Cantidad debe ser mayor a 0"),
        precio_unitario: z.number().positive("Precio debe ser mayor a 0"),
      }),
    )
    .min(1, "Debe agregar al menos un producto"),

  id_cliente: z.number().positive("Debe seleccionar un cliente"),

  metodo_pago: z.enum(["efectivo", "tarjeta_debito", "tarjeta_credito", "transferencia", "yape", "plin"]),

  monto_recibido: z.number().optional(),

  observaciones: z.string().max(500, "Máximo 500 caracteres").optional(),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegistroEmpleadoFormData = z.infer<typeof registroEmpleadoSchema>
export type RegistroClienteFormData = z.infer<typeof registroClienteSchema>
export type VentaFormData = z.infer<typeof ventaSchema>
