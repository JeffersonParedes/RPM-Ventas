# Sistema de Punto de Venta (POS)

Un sistema completo de punto de venta desarrollado con Next.js, TypeScript y Tailwind CSS.

## Características Principales

### 🔐 Autenticación y Autorización
- Sistema de login y registro de empleados
- Roles diferenciados (Supervisor/Vendedor)
- Permisos granulares por funcionalidad
- Sesiones persistentes con localStorage

### 💰 Gestión de Ventas
- Panel de ventas intuitivo con diseño 70%-30%
- Búsqueda de productos por nombre, código y código de barras
- Carrito de compras interactivo con validación de stock
- Cálculo automático de totales, IGV (18%) y cambio
- Múltiples métodos de pago (efectivo, tarjetas, transferencias, Yape, Plin)
- Gestión de clientes con registro rápido

### 📊 Historial y Reportes
- Lista completa de ventas con filtros avanzados
- Búsqueda por fecha, cliente, vendedor y estado
- Paginación y exportación a Excel
- Modal detallado de cada venta
- Anulación de ventas (solo supervisores)

### 🎨 Diseño y UX
- Interfaz moderna y profesional
- Diseño responsive mobile-first
- Tema personalizado con colores corporativos
- Animaciones y transiciones suaves
- Atajos de teclado para mayor productividad

## Tecnologías Utilizadas

- **Frontend**: Next.js 14, React 18, TypeScript
- **Estilos**: Tailwind CSS v4, shadcn/ui
- **Validación**: Zod + React Hook Form
- **Estado**: Context API + React Hooks
- **Iconos**: Lucide React
- **Notificaciones**: Sonner

## Estructura del Proyecto

\`\`\`
├── app/                    # App Router de Next.js
│   ├── login/             # Página de autenticación
│   ├── panel/             # Panel principal de ventas
│   └── ventas/            # Historial de ventas
├── components/            # Componentes reutilizables
│   ├── ui/               # Componentes base de shadcn/ui
│   └── ...               # Componentes específicos del POS
├── contexts/             # Contextos de React
│   ├── auth-context.tsx  # Autenticación
│   └── venta-context.tsx # Gestión de ventas
├── hooks/                # Hooks personalizados
├── lib/                  # Utilidades y configuración
│   ├── types.ts          # Tipos TypeScript
│   ├── mock-data.ts      # Datos de prueba
│   ├── validations.ts    # Esquemas de validación
│   └── utils.ts          # Funciones utilitarias
\`\`\`

## Datos de Prueba

### Usuario Administrador
- **Usuario**: admin
- **Contraseña**: admin123
- **Rol**: Supervisor (permisos completos)

### Productos Disponibles
- Laptop HP Pavilion 15 - S/ 2,500.00
- Mouse Logitech M185 - S/ 45.00
- Teclado Logitech K380 - S/ 120.00
- Samsung Galaxy A54 - S/ 1,299.00
- Audífonos Logitech H390 - S/ 85.00

## Funcionalidades Implementadas

### ✅ Sistema de Autenticación
- [x] Login con validación
- [x] Registro de empleados
- [x] Gestión de roles y permisos
- [x] Sesiones persistentes

### ✅ Panel de Ventas
- [x] Búsqueda de productos
- [x] Carrito interactivo
- [x] Validación de stock
- [x] Cálculos automáticos
- [x] Múltiples métodos de pago
- [x] Registro de clientes

### ✅ Gestión de Inventario
- [x] Control de stock en tiempo real
- [x] Alertas de stock bajo
- [x] Movimientos de inventario
- [x] Actualización automática en ventas

### ✅ Historial de Ventas
- [x] Lista paginada de ventas
- [x] Filtros avanzados
- [x] Modal de detalles
- [x] Anulación de ventas
- [x] Exportación a Excel

### ✅ Características Adicionales
- [x] Diseño responsive
- [x] Atajos de teclado
- [x] Notificaciones toast
- [x] Validaciones en tiempo real
- [x] Estados de carga

## Reglas de Negocio

### Validaciones
- DNI: 8 dígitos numéricos
- Teléfono: 9 dígitos, debe empezar con 9
- Stock: No permitir ventas sin stock disponible
- Pagos: Monto recibido debe ser >= total (efectivo)

### Cálculos
- IGV: 18% sobre subtotal
- Total: Subtotal + IGV - Descuentos
- Cambio: Monto recibido - Total (si es positivo)

### Permisos
- **Vendedor**: Crear ventas, ver productos, registrar clientes
- **Supervisor**: Todos los permisos + anular ventas, ver reportes

## Instalación y Uso

1. **Clonar el repositorio**
2. **Instalar dependencias**: `npm install`
3. **Ejecutar en desarrollo**: `npm run dev`
4. **Abrir**: http://localhost:3000
5. **Iniciar sesión** con las credenciales de prueba

## Próximas Funcionalidades

- [ ] Reportes avanzados y dashboard
- [ ] Gestión de productos (CRUD)
- [ ] Configuración de impresoras
- [ ] Integración con APIs de pago
- [ ] Backup y sincronización de datos
- [ ] Modo offline
- [ ] Códigos de barras personalizados
- [ ] Descuentos y promociones

---

**Desarrollado con ❤️ para retail moderno**
