"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { Usuario, Empleado, Rol, Sucursal, Caja, RegistroEmpleado } from "@/lib/types"
import { usuarios, empleados, roles, usuarioRoles, sucursales, cajas, asignacionesCaja } from "@/lib/mock-data"

interface AuthContextType {
  user: Usuario | null
  empleado: Empleado | null
  rol: Rol | null
  sucursal: Sucursal | null
  caja: Caja | null
  login: (usuario: string, password: string) => Promise<void>
  register: (data: RegistroEmpleado) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null)
  const [empleado, setEmpleado] = useState<Empleado | null>(null)
  const [rol, setRol] = useState<Rol | null>(null)
  const [sucursal, setSucursal] = useState<Sucursal | null>(null)
  const [caja, setCaja] = useState<Caja | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Verificar si hay una sesión guardada
    const savedUser = localStorage.getItem("pos_user")
    if (savedUser) {
      const userData = JSON.parse(savedUser)
      loadUserData(userData.id_usuario)
    }
    setIsLoading(false)
  }, [])

  const loadUserData = (userId: number) => {
    const foundUser = usuarios.find((u) => u.id_usuario === userId)
    if (!foundUser) return

    const foundEmpleado = empleados.find((e) => e.id_empleado === foundUser.id_empleado)
    if (!foundEmpleado) return

    const userRol = usuarioRoles.find((ur) => ur.id_usuario === userId && ur.activo)
    const foundRol = userRol ? roles.find((r) => r.id_rol === userRol.id_rol) : null

    const foundSucursal = sucursales.find((s) => s.id_sucursal === foundEmpleado.id_sucursal)

    const asignacion = asignacionesCaja.find((ac) => ac.id_empleado === foundEmpleado.id_empleado && ac.activa)
    const foundCaja = asignacion ? cajas.find((c) => c.id_caja === asignacion.id_caja) : null

    setUser(foundUser)
    setEmpleado(foundEmpleado)
    setRol(foundRol || null)
    setSucursal(foundSucursal || null)
    setCaja(foundCaja || null)
  }

  const login = async (usuario: string, password: string): Promise<void> => {
    const foundUser = usuarios.find((u) => u.usuario === usuario && u.contraseña === password && u.activo)

    if (!foundUser) {
      throw new Error("Usuario o contraseña incorrectos")
    }

    // Actualizar último acceso
    foundUser.ultimo_acceso = new Date()

    loadUserData(foundUser.id_usuario)
    localStorage.setItem("pos_user", JSON.stringify({ id_usuario: foundUser.id_usuario }))
  }

  const register = async (data: RegistroEmpleado): Promise<void> => {
    // Verificar que el usuario no exista
    const existingUser = usuarios.find((u) => u.usuario === data.usuario)
    if (existingUser) {
      throw new Error("Este usuario ya existe")
    }

    // Verificar que el DNI no exista
    const existingEmpleado = empleados.find((e) => e.dni === data.dni)
    if (existingEmpleado) {
      throw new Error("Este DNI ya está registrado")
    }

    // Verificar que el correo no exista
    const existingEmail = empleados.find((e) => e.correo === data.correo)
    if (existingEmail) {
      throw new Error("Este correo ya está registrado")
    }

    // Crear nuevo empleado
    const newEmpleadoId = Math.max(...empleados.map((e) => e.id_empleado)) + 1
    const newEmpleado: Empleado = {
      id_empleado: newEmpleadoId,
      nombre: data.nombre,
      dni: data.dni,
      correo: data.correo,
      telefono: data.telefono,
      direccion: data.direccion,
      cargo: data.cargo,
      id_sucursal: data.id_sucursal,
      fecha_contratacion: new Date(),
      activo: true,
    }
    empleados.push(newEmpleado)

    // Crear nuevo usuario
    const newUserId = Math.max(...usuarios.map((u) => u.id_usuario)) + 1
    const newUser: Usuario = {
      id_usuario: newUserId,
      usuario: data.usuario,
      contraseña: data.contraseña, // En producción usar bcrypt
      id_empleado: newEmpleadoId,
      ultimo_acceso: new Date(),
      activo: true,
    }
    usuarios.push(newUser)

    // Crear relación usuario-rol
    usuarioRoles.push({
      id_usuario: newUserId,
      id_rol: data.id_rol,
      fecha_asignacion: new Date(),
      activo: true,
    })

    // Asignar caja automáticamente si es vendedor
    if (data.id_rol === 2) {
      // Vendedor
      const cajaDisponible = cajas.find(
        (c) =>
          c.id_sucursal === data.id_sucursal &&
          c.estado === "activa" &&
          !asignacionesCaja.some((ac) => ac.id_caja === c.id_caja && ac.activa),
      )

      if (cajaDisponible) {
        const newAsignacionId = Math.max(...asignacionesCaja.map((ac) => ac.id_asignacion)) + 1
        asignacionesCaja.push({
          id_asignacion: newAsignacionId,
          id_empleado: newEmpleadoId,
          id_caja: cajaDisponible.id_caja,
          fecha_asignacion: new Date(),
          fecha_desasignacion: null,
          turno: "mañana",
          activa: true,
        })
      }
    }
  }

  const logout = () => {
    setUser(null)
    setEmpleado(null)
    setRol(null)
    setSucursal(null)
    setCaja(null)
    localStorage.removeItem("pos_user")
  }

  const value: AuthContextType = {
    user,
    empleado,
    rol,
    sucursal,
    caja,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isLoading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
