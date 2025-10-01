"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  loginSchema,
  registroEmpleadoSchema,
  type LoginFormData,
  type RegistroEmpleadoFormData,
} from "@/lib/validations"
import { sucursales, roles } from "@/lib/mock-data"
import { toast } from "sonner"
import { Store, User, Lock, ArrowLeft, CheckCircle } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const { login, register } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("login")

  // Formulario de login
  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      usuario: "",
      contraseña: "",
    },
  })

  // Formulario de registro
  const registerForm = useForm<RegistroEmpleadoFormData>({
    resolver: zodResolver(registroEmpleadoSchema),
    defaultValues: {
      usuario: "",
      contraseña: "",
      nombre: "",
      dni: "",
      correo: "",
      telefono: "",
      direccion: "",
      cargo: "",
      id_sucursal: 0,
      id_rol: 0,
    },
  })

  const onLogin = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      await login(data.usuario, data.contraseña)
      toast.success("Inicio de sesión exitoso")
      router.push("/panel")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al iniciar sesión")
    } finally {
      setIsLoading(false)
    }
  }

  const onRegister = async (data: RegistroEmpleadoFormData) => {
    setIsLoading(true)
    try {
      await register(data)
      toast.success("Empleado registrado exitosamente")
      setTimeout(() => {
        setActiveTab("login")
        registerForm.reset()
      }, 2000)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al registrar empleado")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-primary rounded-xl p-3">
              <Store className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-balance">Sistema de Ventas</h1>
          <p className="text-muted-foreground mt-2">Punto de Venta Profesional</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Iniciar Sesión</TabsTrigger>
            <TabsTrigger value="register">Registrarse</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Iniciar Sesión
                </CardTitle>
                <CardDescription>Ingresa tus credenciales para acceder al sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="usuario">Usuario</Label>
                    <Input
                      id="usuario"
                      placeholder="Ingresa tu usuario"
                      {...loginForm.register("usuario")}
                      error={loginForm.formState.errors.usuario?.message}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contraseña">Contraseña</Label>
                    <Input
                      id="contraseña"
                      type="password"
                      placeholder="Ingresa tu contraseña"
                      {...loginForm.register("contraseña")}
                      error={loginForm.formState.errors.contraseña?.message}
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Iniciando sesión...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        Iniciar Sesión
                      </div>
                    )}
                  </Button>
                </form>

                <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Credenciales de prueba:</p>
                  <p className="text-sm">
                    <strong>Usuario:</strong> admin
                  </p>
                  <p className="text-sm">
                    <strong>Contraseña:</strong> admin123
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="register">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Registro de Empleado
                </CardTitle>
                <CardDescription>Completa todos los campos para registrar un nuevo empleado</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-6">
                  {/* Datos de Acceso */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                      Datos de Acceso
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="reg-usuario">Usuario *</Label>
                        <Input
                          id="reg-usuario"
                          placeholder="usuario123"
                          {...registerForm.register("usuario")}
                          error={registerForm.formState.errors.usuario?.message}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reg-contraseña">Contraseña *</Label>
                        <Input
                          id="reg-contraseña"
                          type="password"
                          placeholder="••••••••"
                          {...registerForm.register("contraseña")}
                          error={registerForm.formState.errors.contraseña?.message}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Datos Personales */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                      Datos Personales
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="reg-nombre">Nombre Completo *</Label>
                        <Input
                          id="reg-nombre"
                          placeholder="Juan Pérez García"
                          {...registerForm.register("nombre")}
                          error={registerForm.formState.errors.nombre?.message}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reg-dni">DNI *</Label>
                        <Input
                          id="reg-dni"
                          placeholder="12345678"
                          maxLength={8}
                          {...registerForm.register("dni")}
                          error={registerForm.formState.errors.dni?.message}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="reg-correo">Correo Electrónico *</Label>
                        <Input
                          id="reg-correo"
                          type="email"
                          placeholder="juan@email.com"
                          {...registerForm.register("correo")}
                          error={registerForm.formState.errors.correo?.message}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reg-telefono">Teléfono *</Label>
                        <Input
                          id="reg-telefono"
                          placeholder="987654321"
                          maxLength={9}
                          {...registerForm.register("telefono")}
                          error={registerForm.formState.errors.telefono?.message}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-direccion">Dirección *</Label>
                      <Textarea
                        id="reg-direccion"
                        placeholder="Av. Principal 123, Lima"
                        {...registerForm.register("direccion")}
                        error={registerForm.formState.errors.direccion?.message}
                      />
                    </div>
                  </div>

                  {/* Datos Laborales */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                      Datos Laborales
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="reg-cargo">Cargo *</Label>
                        <Input
                          id="reg-cargo"
                          placeholder="Vendedor"
                          {...registerForm.register("cargo")}
                          error={registerForm.formState.errors.cargo?.message}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Sucursal *</Label>
                        <Select onValueChange={(value) => registerForm.setValue("id_sucursal", Number.parseInt(value))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar sucursal" />
                          </SelectTrigger>
                          <SelectContent>
                            {sucursales.map((sucursal) => (
                              <SelectItem key={sucursal.id_sucursal} value={sucursal.id_sucursal.toString()}>
                                {sucursal.nombre}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {registerForm.formState.errors.id_sucursal && (
                          <p className="text-sm text-destructive">
                            {registerForm.formState.errors.id_sucursal.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Rol *</Label>
                      <RadioGroup
                        onValueChange={(value) => registerForm.setValue("id_rol", Number.parseInt(value))}
                        className="flex gap-6"
                      >
                        {roles.map((rol) => (
                          <div key={rol.id_rol} className="flex items-center space-x-2">
                            <RadioGroupItem value={rol.id_rol.toString()} id={`rol-${rol.id_rol}`} />
                            <Label htmlFor={`rol-${rol.id_rol}`} className="capitalize">
                              {rol.nombre}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                      {registerForm.formState.errors.id_rol && (
                        <p className="text-sm text-destructive">{registerForm.formState.errors.id_rol.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={() => setActiveTab("login")} className="flex-1">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Volver al Login
                    </Button>
                    <Button type="submit" className="flex-1" disabled={isLoading}>
                      {isLoading ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Registrando...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4" />
                          Registrar Empleado
                        </div>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
