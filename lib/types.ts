export interface Usuario {
  id_usuario: number
  usuario: string
  contraseña: string
  id_empleado: number
  ultimo_acceso: Date
  activo: boolean
}

export interface Rol {
  id_rol: number
  nombre: "supervisor" | "vendedor"
  descripcion: string
  permisos: string // JSON
}

export interface UsuarioRol {
  id_usuario: number
  id_rol: number
  fecha_asignacion: Date
  activo: boolean
}

export interface Empleado {
  id_empleado: number
  nombre: string
  dni: string
  correo: string
  telefono: string
  direccion: string
  cargo: string
  id_sucursal: number
  fecha_contratacion: Date
  activo: boolean
}

export interface Cliente {
  id_cliente: number
  nombre: string
  dni: string
  correo: string
  telefono: string
  direccion: string
  segmento: "frecuente" | "ocasional" | "corporativo"
  canal_origen: "web" | "app" | "tienda" | "whatsapp"
  es_publico_general: boolean
  fecha_primera_compra: Date
  fecha_registro: Date
  activo: boolean
}

export interface Sucursal {
  id_sucursal: number
  nombre: string
  direccion: string
  ciudad: string
  tipo: "física" | "digital" | "call_center"
  activa: boolean
}

export interface Caja {
  id_caja: number
  numero_caja: string
  nombre: string
  id_sucursal: number
  tipo: "principal" | "secundaria" | "express"
  estado: "activa" | "inactiva" | "mantenimiento"
  saldo_inicial: number
  saldo_actual: number
  fecha_apertura: Date
  fecha_cierre: Date | null
  activa: boolean
}

export interface AsignacionCaja {
  id_asignacion: number
  id_empleado: number
  id_caja: number
  fecha_asignacion: Date
  fecha_desasignacion: Date | null
  turno: "mañana" | "tarde" | "noche"
  activa: boolean
}

export interface Producto {
  id_producto: number
  codigo: string
  codigo_barras: string
  nombre: string
  descripcion: string
  precio: number
  id_categoria: number
  id_marca: number
  tipo_origen: "propio" | "marketplace"
  id_proveedor: number
  activo: boolean
  fecha_creacion: Date
}

export interface Inventario {
  id_inventario: number
  id_producto: number
  id_almacen: number
  stock_actual: number
  stock_minimo: number
  stock_maximo: number
  ubicacion: string
}

export interface Venta {
  id_venta: number
  numero_venta: string
  tipo_comprobante: "factura" | "boleta" | "ticket"
  fecha: Date
  id_cliente: number
  id_empleado: number
  id_sucursal: number
  id_caja: number
  canal_venta: "web" | "app" | "tienda" | "call_center"
  metodo_pago: "efectivo" | "tarjeta_debito" | "tarjeta_credito" | "transferencia" | "yape" | "plin"
  monto_recibido: number
  cambio: number
  subtotal: number
  impuestos: number
  descuentos: number
  total: number
  estado: "pendiente" | "confirmada" | "cancelada" | "anulada"
  observaciones: string
}

export interface DetalleVenta {
  id_detalle: number
  id_venta: number
  id_producto: number
  cantidad: number
  precio_unitario: number
  descuento_linea: number
  subtotal: number
}

export interface Categoria {
  id_categoria: number
  nombre: string
  descripcion: string
}

export interface Marca {
  id_marca: number
  nombre: string
  descripcion: string
}

export interface Almacen {
  id_almacen: number
  nombre: string
  direccion: string
  id_sucursal: number
  tipo: "principal" | "temporal" | "devoluciones"
  activo: boolean
}

export interface Proveedor {
  id_proveedor: number
  nombre: string
  contacto: string
  telefono: string
  correo: string
  direccion: string
  activo: boolean
}

export interface MovimientoInventario {
  id_movimiento: number
  id_inventario: number
  tipo_movimiento: "entrada" | "salida" | "ajuste" | "transferencia"
  cantidad: number
  motivo: string
  fecha: Date
  id_empleado: number
  referencia: string
}

export interface MovimientoCaja {
  id_movimiento_caja: number
  id_caja: number
  id_empleado: number
  tipo_movimiento: "venta" | "devolucion" | "retiro" | "deposito" | "apertura" | "cierre" | "anulacion"
  monto: number
  metodo_pago: string
  referencia: string
  fecha: Date
  observaciones: string
}

// Interfaces adicionales para el frontend
export interface ProductoCarrito {
  id_producto: number
  codigo: string
  nombre: string
  precio_unitario: number
  cantidad: number
  subtotal: number
  stock_disponible: number
}

export interface RegistroEmpleado {
  usuario: string
  contraseña: string
  nombre: string
  dni: string
  correo: string
  telefono: string
  direccion: string
  cargo: string
  id_sucursal: number
  id_rol: number
}

export type MetodoPago = "efectivo" | "tarjeta_debito" | "tarjeta_credito" | "transferencia" | "yape" | "plin"
export type EstadoVenta = "pendiente" | "confirmada" | "cancelada" | "anulada"
export type TipoComprobante = "factura" | "boleta" | "ticket"
