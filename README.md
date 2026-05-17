# 🐾 Mascotas Trux - Portal de Mascotas Perdidas y Adopción

Plataforma web completa para reportar mascotas perdidas, mascotas encontradas y animales en adopción en Trujillo, Perú. Conecta a dueños de mascotas, rescatistas y personas interesadas en adoptar.

## 🎯 Características Principales

### Core Features
- ✅ **Autenticación JWT** - Registro e inicio de sesión seguro
- ✅ **Reportar Mascotas** - Crear reportes de mascotas perdidas/encontradas
- ✅ **Galería de Imágenes** - Subir múltiples imágenes con Cloudinary
- ✅ **Mapa Interactivo** - Ver mascotas en un mapa con Leaflet
- ✅ **Búsqueda y Filtrado** - Filtrar por tipo, estado, ubicación

### Features Avanzadas (Phase A)
- ✅ **Sistema de Mensajería** - Chat entre usuarios
- ✅ **Favoritos/Wishlist** - Guardar mascotas favoritas
- ✅ **Notificaciones** - Alertas en tiempo real
- ✅ **Perfil de Usuario** - Gestionar información personal

### En Construcción
- 🔄 **Testing** - Suite completa de tests (Jest, E2E)
- 🔄 **Deployment** - Vercel + Railway
- 🔄 **Documentación API** - Swagger/OpenAPI

## 🛠️ Stack Tecnológico

### Frontend
- **Next.js 16.2.4** - React framework con SSR
- **TypeScript 5** - Type safety
- **Tailwind CSS 4** - Utility-first styling
- **React-Leaflet** - Mapas interactivos
- **React-Hooks** - State management

### Backend (API Routes)
- **Next.js API Routes** - Serverless functions
- **Node.js + Express-like routing**
- **Prisma ORM 5.22** - Database management

### Database & Storage
- **PostgreSQL 15+** - Relational database
- **Cloudinary** - Image hosting & CDN
- **Prisma Migrations** - Database versioning

### Authentication & Security
- **JWT (JSON Web Tokens)** - Bearer token auth
- **Bcrypt** - Password hashing
- **CORS** - Cross-origin security

### Development Tools
- **ESLint** - Code linting
- **Jest** - Unit testing framework
- **Testing Library** - Component testing

## 📋 Requisitos Previos

- Node.js 18+
- PostgreSQL 15+
- npm o yarn
- Cuenta Cloudinary (para subir imágenes)

## 🚀 Instalación y Setup

### 1. Clonar Repositorio
```bash
git clone <repo-url>
cd MASCOTAS/mascotas-app
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configurar Variables de Entorno
Crear archivo `.env.local`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/mascotas_db?schema=public
JWT_SECRET=your_super_secure_secret_here
CLOUDINARY_CLOUD_NAME=djanamytl
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=djanamytl
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Configurar Base de Datos
```bash
# Crear base de datos PostgreSQL
createdb mascotas_db

# Ejecutar migraciones
npx prisma migrate dev

# Generar cliente Prisma
npx prisma generate
```

### 5. Iniciar Servidor de Desarrollo
```bash
npm run dev
```

Accede a http://localhost:3000

## 📁 Estructura del Proyecto

```
mascotas-app/
├── src/
│   ├── app/
│   │   ├── api/               # API Routes
│   │   │   ├── auth/          # Authentication endpoints
│   │   │   ├── pets/          # Pet CRUD endpoints
│   │   │   ├── messages/      # Messaging endpoints
│   │   │   ├── favorites/     # Favorites endpoints
│   │   │   ├── notifications/ # Notifications endpoints
│   │   │   └── upload/        # Image upload endpoint
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   ├── login/             # Login page
│   │   ├── registro/          # Registration page
│   │   ├── reportar/          # Report pet page
│   │   ├── perdidos/          # Lost pets listing
│   │   ├── adopcion/          # Adoption listing
│   │   ├── favoritos/         # Favorites page
│   │   ├── mensajes/          # Messages page
│   │   ├── perfil/            # User profile page
│   │   └── mascotas/[id]/     # Pet detail page
│   ├── components/
│   │   ├── ui/                # Reusable UI components
│   │   │   ├── Input.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Textarea.tsx
│   │   │   ├── Select.tsx
│   │   │   └── Alert.tsx
│   │   ├── forms/             # Form components
│   │   ├── PetCard.tsx        # Pet card component
│   │   ├── PetsList.tsx       # Pets list component
│   │   ├── Map.tsx            # Map wrapper
│   │   ├── MapContent.tsx     # Map implementation
│   │   ├── ChatInterface.tsx  # Chat component
│   │   ├── NotificationsBell.tsx # Notifications component
│   │   └── Navbar.tsx         # Navigation bar
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client
│   │   ├── jwt.ts             # JWT utilities
│   │   ├── auth.ts            # Password hashing
│   │   ├── api-utils.ts       # API helpers
│   │   ├── api-client.ts      # Frontend API client
│   │   ├── session.ts         # Session management
│   │   ├── cloudinary.ts      # Cloudinary utilities
│   │   └── swagger.ts         # OpenAPI spec
│   └── globals.css            # Global styles
├── prisma/
│   └── schema.prisma          # Database schema
├── jest.config.js             # Jest configuration
├── jest.setup.js              # Jest setup file
├── vercel.json                # Vercel deployment config
├── .env.example               # Environment variables template
├── package.json
├── tsconfig.json
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Crear nueva cuenta
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Mascotas
- `GET /api/pets` - Listar mascotas (con filtros)
- `POST /api/pets` - Crear nueva mascota
- `GET /api/pets/:id` - Obtener detalles de mascota
- `PUT /api/pets/:id` - Actualizar mascota
- `DELETE /api/pets/:id` - Eliminar mascota

### Mensajes
- `GET /api/messages?conversationWith=userId` - Obtener conversación
- `POST /api/messages` - Enviar mensaje

### Favoritos
- `GET /api/favorites` - Obtener favoritos
- `POST /api/favorites` - Agregar a favoritos
- `DELETE /api/favorites/:petId` - Remover de favoritos

### Notificaciones
- `GET /api/notifications` - Obtener notificaciones
- `PUT /api/notifications/:id/read` - Marcar como leída
- `POST /api/notifications/read-all` - Marcar todas como leídas

### Usuario
- `GET /api/users/profile` - Obtener perfil
- `PUT /api/users/profile` - Actualizar perfil

## 🗄️ Modelos de Base de Datos

Ver [Schema Prisma](prisma/schema.prisma) para detalles completos.

### Entidades Principales
- **User** - Usuarios registrados
- **Pet** - Mascotas reportadas
- **Location** - Ubicación de mascota
- **PetImage** - Imágenes de mascota
- **Message** - Mensajes entre usuarios
- **Favorite** - Mascotas favoritas
- **Notification** - Notificaciones del sistema

## 🧪 Testing

### Ejecutar Tests
```bash
npm test
```

### Tests Disponibles
- ✅ Unit tests para API client
- ✅ Component tests para UI components

### Cobertura
```bash
npm test -- --coverage
```

## 📦 Build & Deployment

### Build Producción
```bash
npm run build
```

### Deploy a Vercel
1. Conectar repositorio a Vercel
2. Configurar variables de entorno
3. Auto-deploy en cada push a main

Ver [VERCEL_DEPLOYMENT.md](../VERCEL_DEPLOYMENT.md) para detalles.

### Deploy a Railway
1. Crear proyecto en Railway
2. Conectar PostgreSQL
3. Agregar variables de entorno
4. Ejecutar migraciones

Ver [RAILWAY_DEPLOYMENT.md](../RAILWAY_DEPLOYMENT.md) para detalles.

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt (salt: 10)
- JWT con expiración de 7 días
- CORS configurado
- Variables de entorno para secretos
- Validación en cliente y servidor
- Encriptación de archivos en Cloudinary

## 📱 Páginas Disponibles

| Ruta | Descripción |
|------|-------------|
| `/` | Home - Bienvenida |
| `/login` | Iniciar sesión |
| `/registro` | Crear cuenta |
| `/reportar` | Reportar mascota |
| `/perdidos` | Mascotas perdidas |
| `/adopcion` | Mascotas en adopción |
| `/mascotas/:id` | Detalle de mascota |
| `/favoritos` | Tus favoritos |
| `/mensajes` | Chat |
| `/perfil` | Perfil de usuario |

## 🐛 Troubleshooting

### Error de conexión a BD
```bash
# Verificar que PostgreSQL está corriendo
# Verificar DATABASE_URL en .env.local
npx prisma migrate dev
```

### Error en Cloudinary
- Verificar credenciales en .env.local
- Verificar que el archivo es tipo image/*
- Verificar tamaño < 5MB

### Error en Leaflet
- Usar dynamic import con `ssr: false`
- No usar SSR en componentes interactivos

## 📚 Documentación Adicional

- [API Documentation](src/lib/swagger.ts) - Especificación OpenAPI
- [Vercel Deploy Guide](../VERCEL_DEPLOYMENT.md)
- [Railway Deploy Guide](../RAILWAY_DEPLOYMENT.md)
- [Environment Variables](. env.example)

## 📞 Soporte

- 🐛 Reportar bugs: GitHub Issues
- 💬 Preguntas: [Email]
- 📖 Docs: Este README

## 📄 Licencia

MIT License - Libre para usar y modificar

## 🚀 Próximas Mejoras

- [ ] Notificaciones en tiempo real (WebSockets)
- [ ] Mobile app (React Native)
- [ ] Sistema de ratings/reviews
- [ ] Integración con redes sociales
- [ ] Dark mode
- [ ] Internacionalización (i18n)
- [ ] Analytics

---

**Versión:** 1.0.0  
**Última actualización:** Mayo 2026  
**Estado:** En Desarrollo 🚧
