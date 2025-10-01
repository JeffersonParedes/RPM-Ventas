import type {
  Usuario,
  Empleado,
  Rol,
  UsuarioRol,
  Cliente,
  Sucursal,
  Caja,
  AsignacionCaja,
  Producto,
  Categoria,
  Marca,
  Almacen,
  Proveedor,
  Inventario,
  Venta,
  DetalleVenta,
  MovimientoInventario,
  MovimientoCaja,
} from "./types"

// Sucursales
export const sucursales: Sucursal[] = [
  {
    id_sucursal: 1,
    nombre: "Sucursal Central",
    direccion: "Av. Principal 123",
    ciudad: "Lima",
    tipo: "física",
    activa: true,
  },
  {
    id_sucursal: 2,
    nombre: "Sucursal Norte",
    direccion: "Calle Los Olivos 456",
    ciudad: "Lima",
    tipo: "física",
    activa: true,
  },
]

// Cajas
export const cajas: Caja[] = [
  {
    id_caja: 1,
    numero_caja: "CAJA-001",
    nombre: "Caja Principal",
    id_sucursal: 1,
    tipo: "principal",
    estado: "activa",
    saldo_inicial: 500,
    saldo_actual: 3250,
    fecha_apertura: new Date(),
    fecha_cierre: null,
    activa: true,
  },
  {
    id_caja: 2,
    numero_caja: "CAJA-002",
    nombre: "Caja Express",
    id_sucursal: 1,
    tipo: "express",
    estado: "activa",
    saldo_inicial: 200,
    saldo_actual: 1580,
    fecha_apertura: new Date(),
    fecha_cierre: null,
    activa: true,
  },
]

// Roles
export const roles: Rol[] = [
  {
    id_rol: 1,
    nombre: "supervisor",
    descripcion: "Supervisor de tienda con permisos completos",
    permisos: JSON.stringify({
      ventas: ["crear", "editar", "anular", "ver"],
      productos: ["crear", "editar", "eliminar", "ver"],
      empleados: ["crear", "editar", "ver"],
      reportes: ["ver", "exportar"],
    }),
  },
  {
    id_rol: 2,
    nombre: "vendedor",
    descripcion: "Vendedor de tienda",
    permisos: JSON.stringify({
      ventas: ["crear", "ver"],
      productos: ["ver"],
      clientes: ["crear", "ver"],
    }),
  },
]

// Empleados
export const empleados: Empleado[] = [
  {
    id_empleado: 1,
    nombre: "Administrador del Sistema",
    dni: "99999999",
    correo: "admin@sistema.com",
    telefono: "999999999",
    direccion: "Oficina Central",
    cargo: "Administrador",
    id_sucursal: 1,
    fecha_contratacion: new Date("2024-01-01"),
    activo: true,
  },
]

// Usuarios
export const usuarios: Usuario[] = [
  {
    id_usuario: 1,
    usuario: "admin",
    contraseña: "admin123",
    id_empleado: 1,
    ultimo_acceso: new Date(),
    activo: true,
  },
]

// Usuario-Rol
export const usuarioRoles: UsuarioRol[] = [
  {
    id_usuario: 1,
    id_rol: 1,
    fecha_asignacion: new Date(),
    activo: true,
  },
]

// Asignación de Caja
export const asignacionesCaja: AsignacionCaja[] = [
  {
    id_asignacion: 1,
    id_empleado: 1,
    id_caja: 1,
    fecha_asignacion: new Date(),
    fecha_desasignacion: null,
    turno: "mañana",
    activa: true,
  },
]

// Clientes
export const clientes: Cliente[] = [
  {
    id_cliente: 1,
    nombre: "Público General",
    dni: "",
    correo: "",
    telefono: "",
    direccion: "",
    segmento: "ocasional",
    canal_origen: "tienda",
    es_publico_general: true,
    fecha_primera_compra: new Date(),
    fecha_registro: new Date(),
    activo: true,
  },
  {
    id_cliente: 2,
    nombre: "Juan Carlos Pérez García",
    dni: "12345678",
    correo: "juan.perez@email.com",
    telefono: "987654321",
    direccion: "Av. Los Próceres 789, Lima",
    segmento: "frecuente",
    canal_origen: "tienda",
    es_publico_general: false,
    fecha_primera_compra: new Date("2024-01-15"),
    fecha_registro: new Date("2024-01-15"),
    activo: true,
  },
  {
    id_cliente: 3,
    nombre: "María Elena Torres Sánchez",
    dni: "87654321",
    correo: "maria.torres@email.com",
    telefono: "912345678",
    direccion: "Jr. Las Flores 456, Lima",
    segmento: "ocasional",
    canal_origen: "web",
    es_publico_general: false,
    fecha_primera_compra: new Date("2024-06-20"),
    fecha_registro: new Date("2024-06-20"),
    activo: true,
  },
]

// Categorías
export const categorias: Categoria[] = [
  { id_categoria: 1, nombre: "Electrónica", descripcion: "Dispositivos electrónicos" },
  { id_categoria: 2, nombre: "Computadoras", descripcion: "Laptops y PCs" },
  { id_categoria: 3, nombre: "Accesorios", descripcion: "Periféricos y accesorios" },
  { id_categoria: 4, nombre: "Smartphones", descripcion: "Teléfonos móviles" },
]

// Marcas
export const marcas: Marca[] = [
  { id_marca: 1, nombre: "HP", descripcion: "Hewlett-Packard" },
  { id_marca: 2, nombre: "Logitech", descripcion: "Accesorios de computadora" },
  { id_marca: 3, nombre: "Samsung", descripcion: "Electrónica surcoreana" },
  { id_marca: 4, nombre: "Apple", descripcion: "Tecnología premium" },
]

// Proveedores
export const proveedores: Proveedor[] = [
  {
    id_proveedor: 1,
    nombre: "Distribuidora Tech SAC",
    contacto: "Carlos Mendoza",
    telefono: "987654321",
    correo: "ventas@distribuidoratech.com",
    direccion: "Av. Industrial 123, Lima",
    activo: true,
  },
  {
    id_proveedor: 2,
    nombre: "Importaciones Digitales EIRL",
    contacto: "Ana Rodríguez",
    telefono: "912345678",
    correo: "compras@impdigitales.com",
    direccion: "Jr. Comercio 456, Lima",
    activo: true,
  },
]

// Almacenes
export const almacenes: Almacen[] = [
  {
    id_almacen: 1,
    nombre: "Almacén Principal Central",
    direccion: "Av. Principal 123 - Almacén",
    id_sucursal: 1,
    tipo: "principal",
    activo: true,
  },
  {
    id_almacen: 2,
    nombre: "Almacén Temporal Central",
    direccion: "Av. Principal 123 - Piso 2",
    id_sucursal: 1,
    tipo: "temporal",
    activo: true,
  },
]

// Productos
export const productos: Producto[] = [
  {
    id_producto: 1,
    codigo: "PROD-001",
    codigo_barras: "7501234567890",
    nombre: "Laptop HP Pavilion 15",
    descripcion: 'Laptop HP Pavilion 15.6", Intel Core i5, 8GB RAM, 512GB SSD',
    precio: 2500.0,
    id_categoria: 2,
    id_marca: 1,
    tipo_origen: "propio",
    id_proveedor: 1,
    activo: true,
    fecha_creacion: new Date(),
  },
  {
    id_producto: 2,
    codigo: "PROD-002",
    codigo_barras: "7501234567891",
    nombre: "Mouse Logitech M185",
    descripcion: "Mouse inalámbrico Logitech, ergonómico, batería de 12 meses",
    precio: 45.0,
    id_categoria: 3,
    id_marca: 2,
    tipo_origen: "propio",
    id_proveedor: 1,
    activo: true,
    fecha_creacion: new Date(),
  },
  {
    id_producto: 3,
    codigo: "PROD-003",
    codigo_barras: "7501234567892",
    nombre: "Teclado Logitech K380",
    descripcion: "Teclado bluetooth compacto, multi-dispositivo",
    precio: 120.0,
    id_categoria: 3,
    id_marca: 2,
    tipo_origen: "propio",
    id_proveedor: 1,
    activo: true,
    fecha_creacion: new Date(),
  },
  {
    id_producto: 4,
    codigo: "PROD-004",
    codigo_barras: "7501234567893",
    nombre: "Samsung Galaxy A54 128GB",
    descripcion: "Smartphone Samsung Galaxy A54, 128GB, 6GB RAM, cámara 50MP",
    precio: 1299.0,
    id_categoria: 4,
    id_marca: 3,
    tipo_origen: "marketplace",
    id_proveedor: 2,
    activo: true,
    fecha_creacion: new Date(),
  },
  {
    id_producto: 5,
    codigo: "PROD-005",
    codigo_barras: "7501234567894",
    nombre: "Audífonos Logitech H390",
    descripcion: "Audífonos USB con micrófono, ideal para videollamadas",
    precio: 85.0,
    id_categoria: 3,
    id_marca: 2,
    tipo_origen: "propio",
    id_proveedor: 1,
    activo: true,
    fecha_creacion: new Date(),
  },
]

// Inventario
export const inventario: Inventario[] = [
  {
    id_inventario: 1,
    id_producto: 1,
    id_almacen: 1,
    stock_actual: 15,
    stock_minimo: 5,
    stock_maximo: 50,
    ubicacion: "A-12-3",
  },
  {
    id_inventario: 2,
    id_producto: 2,
    id_almacen: 1,
    stock_actual: 50,
    stock_minimo: 20,
    stock_maximo: 100,
    ubicacion: "B-05-2",
  },
  {
    id_inventario: 3,
    id_producto: 3,
    id_almacen: 1,
    stock_actual: 30,
    stock_minimo: 10,
    stock_maximo: 80,
    ubicacion: "B-05-3",
  },
  {
    id_inventario: 4,
    id_producto: 4,
    id_almacen: 1,
    stock_actual: 25,
    stock_minimo: 10,
    stock_maximo: 60,
    ubicacion: "C-08-1",
  },
  {
    id_inventario: 5,
    id_producto: 5,
    id_almacen: 1,
    stock_actual: 40,
    stock_minimo: 15,
    stock_maximo: 100,
    ubicacion: "B-06-1",
  },
]

// Ventas (datos de ejemplo)
export const ventas: Venta[] = []
export const detallesVenta: DetalleVenta[] = []
export const movimientosInventario: MovimientoInventario[] = []
export const movimientosCaja: MovimientoCaja[] = []
