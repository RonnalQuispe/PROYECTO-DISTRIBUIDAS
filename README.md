# Sistema de Delivery Inteligente (Monorepo)

Este proyecto contiene la arquitectura y el código base para un **Sistema de Delivery Inteligente** estructurado como un monorepo administrado por **pnpm Workspaces** y compilado con **TurboRepo**. Está diseñado con un enfoque de código limpio (Clean Architecture), principios SOLID aplicados rigurosamente, y preparado para un despliegue automático en [Render.com](https://render.com) utilizando archivos Blueprint (`render.yaml`).

---

## 🛠️ Stack Tecnológico

- **Gestión de Monorepo**: [TurboRepo](https://turbo.build/) + [pnpm](https://pnpm.io/)
- **Base de Datos Relacional**: PostgreSQL (hospedada en Render DB) + [Prisma ORM](https://www.prisma.io/)
- **Base de Datos NoSQL**: MongoDB (hospedada en MongoDB Atlas) + [Mongoose](https://mongoosejs.com/)
- **Backend / API**: Express.js + `http-proxy-middleware` (API Gateway)
- **Frontend Móvil**: React Native con Expo Go (navegación con Expo Router)
- **Administración Web**: Next.js (Dashboard administrativo con diseño HSL moderno)
- **Gestión de Estado**: Zustand (Frontend en memoria) + React Query (Smart Polling del servidor)

---

## 📁 Estructura del Monorepo

```
/
├── apps/
│   ├── expo/                 # App móvil React Native + Expo Router
│   │   └── src/
│   │       ├── hooks/        # Hook de Smart Polling (React Query)
│   │       └── store/        # Caché local (Zustand)
│   └── web/                  # Next.js Web Admin (Dashboard)
├── packages/
│   ├── api/                  # Microservicios y Puerta de Enlace (API Gateway)
│   │   ├── gateway/          # API Gateway (Proxy de peticiones + Auth JWT)
│   │   ├── pedidos/          # Servicio de Pedidos (PostgreSQL, SOLID, Prisma)
│   │   └── geolocalizacion/  # Servicio de Geolocalización (MongoDB, 2dsphere, Mongoose)
│   ├── db/                   # Acceso y esquemas compartidos de bases de datos
│   │   ├── prisma/           # Esquemas y migraciones de PostgreSQL
│   │   └── src/              # Clientes de Prisma y Mongoose
│   └── types/                # Interfaces TypeScript compartidas
├── turbo.json                # Configuración de compilación optimizada de TurboRepo
├── render.yaml               # Configuración Blueprint para desplegar en Render
├── package.json              # Configuración y scripts del monorepo raíz
└── pnpm-workspace.yaml       # Registro de workspaces para pnpm
```

---

## 🪐 Principios SOLID en el Código

En la capa de microservicios, cada módulo está documentado explicando el principio SOLID aplicado:

1. **Responsabilidad Única (S)**: Los controladores (`pedido.controller.ts`) sólo manejan peticiones HTTP, mientras que los servicios (`pedido.service.ts`) manejan reglas de negocio y los repositorios (`prisma.repository.ts`) manejan la persistencia.
2. **Abierto/Cerrado (O)**: Los servicios y llamadas son fácilmente extensibles. Podemos agregar reglas de negocio heredando o inyectando nuevos filtros sin modificar la lógica fundamental del controlador.
3. **Sustitución de Liskov (L)**: Implementamos repositorios específicos basados en interfaces rigurosas (`IPedidoRepository`). Podemos sustituir el repositorio Prisma real por un repositorio en memoria (`InMemoryPedidoRepository`) para realizar pruebas unitarias rápidas sin tocar el resto de la aplicación.
4. **Segregación de Interfaces (I)**: Las interfaces del dominio (`domain/interfaces.ts`) están separadas para evitar que una clase dependa de firmas que no utiliza (por ejemplo, el repositorio de pedidos es independiente del repositorio de claves de idempotencia).
5. **Inversión de Dependencias (D)**: Las capas de alto nivel (servicios de aplicación) no dependen de las capas de bajo nivel (Prisma, Mongoose, Express). En su lugar, dependen de abstracciones (interfaces), y estas implementaciones se inyectan a través del constructor (Inyección de Dependencias).

---

## ⚙️ Configuración y Ejecución Local

### Prerrequisitos

- Node.js (v18 o superior)
- pnpm instalado globalmente (`npm install -g pnpm`)
- Una instancia de **PostgreSQL** ejecutándose localmente o en la nube.
- Una instancia de **MongoDB** ejecutándose localmente o en la nube.

### 1. Clonar e Instalar Dependencias

Desde la raíz del proyecto, ejecuta:

```bash
pnpm install
```

### 2. Variables de Entorno

Crea archivos `.env` en los siguientes directorios para definir las credenciales:

#### En `/packages/api/gateway/.env`:
```env
PORT=8080
JWT_SECRET=tu-clave-secreta-de-prueba
PEDIDOS_SERVICE_URL=http://localhost:3001
GEOLOCALIZACION_SERVICE_URL=http://localhost:3002
```

#### En `/packages/api/pedidos/.env` (o en la raíz si prefieres):
```env
PORT=3001
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/delivery?schema=public"
```

#### En `/packages/api/geolocalizacion/.env`:
```env
PORT=3002
MONGODB_URI="mongodb://localhost:27017/delivery"
```

### 3. Generar el Cliente de Prisma

Para mapear los modelos de base de datos relacionales al cliente de TypeScript:

```bash
pnpm --filter @sistema-delivery/db prisma:generate
```

*Nota: Para aplicar los esquemas en tu base de datos local de PostgreSQL ejecutando las migraciones:*
```bash
# Opcional si usas una BD Postgres vacía
pnpm --filter @sistema-delivery/db exec prisma db push
```

### 4. Ejecución en Modo Desarrollo

Levanta todos los microservicios, el gateway, Next.js y Expo concurrentemente mediante TurboRepo:

```bash
pnpm dev
```

Las aplicaciones estarán corriendo en los siguientes puertos locales por defecto:
- **Web Admin (Next.js)**: `http://localhost:3000`
- **API Gateway (Express Proxy)**: `http://localhost:8080` (Redirige `/api/pedidos` y `/api/geolocalizacion`)
- **Servicio de Pedidos**: `http://localhost:3001`
- **Servicio de Geolocalización**: `http://localhost:3002`
- **App Móvil (Expo)**: Levanta la interfaz interactiva de Metro Bundler.

---

## 🚀 Despliegue en Render.com

Este monorepo está completamente configurado para su despliegue mediante un Blueprint. 

### Pasos para desplegar:

1. Sube este repositorio a tu cuenta de **GitHub** o **GitLab**.
2. Ve al panel de control de [Render.com](https://dashboard.render.com).
3. Haz clic en **New** -> **Blueprint**.
4. Conecta tu repositorio de GitHub.
5. Render leerá el archivo `render.yaml` automáticamente y te presentará una lista de servicios a crear:
   - Una base de datos PostgreSQL administrada (`delivery-db`).
   - El servicio web API Gateway (`delivery-gateway`).
   - El servicio web de Pedidos (`delivery-pedidos-service`).
   - El servicio web de Geolocalización (`delivery-geolocalizacion-service`).
   - El sitio web del Admin Panel (`delivery-web-admin`).
6. Configura el parámetro `MONGODB_URI` en los ajustes de variables de entorno del servicio de geolocalización de Render apuntando a tu cluster de **MongoDB Atlas**.
7. Haz clic en **Apply**. Render creará e interconectará todos los servicios de forma automática y gratuita.
