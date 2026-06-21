# 🐾 Mascotas Trux

Portal web para reportar mascotas perdidas, mascotas encontradas, y mascotas en adopción en Trujillo, Perú. Cualquiera puede entrar a ver los reportes; para publicar uno o mandar mensajes hay que crear una cuenta.

Esta guía asume que no sabes nada de este proyecto todavía. Sigue los pasos en orden.

## ¿Qué necesito tener instalado primero?

1. **Node.js** versión 20 o más nueva. Descárgalo de [nodejs.org](https://nodejs.org) (instala la versión "LTS"). Para confirmar que quedó instalado, abre una terminal y escribe:
   ```bash
   node --version
   ```
   Debe mostrarte algo como `v20.x.x` o más.

2. **PostgreSQL** (la base de datos). La forma más fácil para empezar es crear una base gratuita en [neon.com](https://neon.com) o [supabase.com](https://supabase.com) — te dan una URL de conexión sin instalar nada en tu compu. Si prefieres instalarlo en tu propia máquina, descárgalo de [postgresql.org](https://www.postgresql.org/download/).

3. **Una cuenta en [Cloudinary](https://cloudinary.com)** (gratis) — ahí se guardan las fotos de las mascotas que la gente sube.

4. **Git** para descargar el código. Si no lo tienes, [descárgalo aquí](https://git-scm.com/downloads).

## Paso a paso para correrlo en tu computadora

### 1. Descargar el código

```bash
git clone https://github.com/VirusCuby/MascottasTopicosSoftware.git
cd MascottasTopicosSoftware
```

### 2. Instalar las dependencias

Esto descarga todas las librerías que el proyecto necesita (puede tardar un par de minutos):

```bash
npm install
```

### 3. Configurar las variables de entorno

El proyecto necesita un archivo `.env.local` con tus propias claves (base de datos, Cloudinary, etc.) — ese archivo nunca se sube a GitHub porque tiene información sensible. Hay una plantilla lista para copiar:

```bash
cp .env.example .env.local
```

Abre `.env.local` con cualquier editor de texto y rellena cada valor:

- `DATABASE_URL` → la URL de conexión que te dio Neon/Supabase/tu Postgres local.
- `JWT_SECRET` → cualquier texto largo y aleatorio (esto firma las sesiones de los usuarios). Por ejemplo, puedes generarlo así: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` → los encuentras en el dashboard de Cloudinary, sección "API Keys".
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` → el mismo valor que `CLOUDINARY_CLOUD_NAME`.
- `NEXT_PUBLIC_APP_URL` → déjalo como `http://localhost:3000` mientras pruebas en tu compu.

### 4. Crear las tablas en la base de datos

Esto le dice a la base de datos cómo deben verse las tablas (usuarios, mascotas, mensajes, etc.):

```bash
npx prisma migrate deploy
npx prisma generate
```

### 5. Encender el proyecto

```bash
npm run dev
```

Abre tu navegador en **http://localhost:3000** — ya debería estar funcionando.

### ¿Cómo lo apago?

En la terminal donde corre, presiona `Ctrl + C`.

## ¿Cómo sé que todo quedó bien armado? (verificación)

Antes de dar por hecho que algo está roto, corre esto — si todo sale en verde, el proyecto está sano:

```bash
npm run lint      # revisa errores de estilo/código
npm test          # corre las pruebas automáticas
npm run build     # compila la versión de producción
```

## ¿Cómo funciona esto por dentro? (mapa rápido)

No necesitas leer todo el código para entender el proyecto, solo saber dónde buscar:

```
src/
├── app/                  → cada carpeta es una página (Next.js usa el nombre de la carpeta como la URL)
│   ├── page.tsx          → la página de inicio ("/")
│   ├── login/            → "/login"
│   ├── registro/         → "/registro" (crear cuenta)
│   ├── reportar/         → "/reportar" (publicar una mascota)
│   ├── perdidos/         → "/perdidos" (listado de mascotas perdidas)
│   ├── adopcion/         → "/adopcion"
│   ├── mascotas/[id]/    → "/mascotas/16", el detalle de una mascota puntual
│   ├── mensajes/         → chat entre usuarios
│   ├── favoritos/        → mascotas guardadas
│   ├── mis-reportes/     → lo que tú mismo publicaste
│   ├── perfil/           → tu cuenta
│   └── api/              → el "backend": cada carpeta aquí es un endpoint (ej. api/pets/ responde a /api/pets)
├── components/           → piezas reutilizables de interfaz (tarjetas de mascota, formularios, el menú de arriba...)
├── lib/                  → funciones de apoyo (conexión a la base de datos, JWT, validaciones, el cliente que llama a la API)
└── types/                → formas de los datos (TypeScript)

prisma/schema.prisma      → la definición de las tablas de la base de datos
scripts/screenshot.mjs    → toma una captura de cualquier página corriendo (útil para revisar visualmente)
```

**La idea general:** las páginas en `src/app/` muestran la interfaz; cuando necesitan datos, llaman a los endpoints en `src/app/api/` (definidos via `src/lib/api-client.ts`); esos endpoints hablan con la base de datos PostgreSQL a través de Prisma.

## Comandos disponibles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Corre el proyecto en tu compu para desarrollar |
| `npm run build` | Compila la versión lista para producción |
| `npm start` | Corre esa versión ya compilada |
| `npm run lint` | Revisa errores de estilo/código |
| `npm test` | Corre las pruebas automáticas |
| `npx prisma studio` | Abre una interfaz visual para ver/editar la base de datos en el navegador |
| `node scripts/screenshot.mjs <url> <archivo.png>` | Toma una captura de pantalla de cualquier página (ej. `node scripts/screenshot.mjs http://localhost:3000/ home.png`) |

## Problemas comunes

**"No puedo conectarme a la base de datos"** → revisa que `DATABASE_URL` en `.env.local` esté bien escrita y que la base de datos esté efectivamente corriendo/accesible. Después vuelve a correr `npx prisma migrate deploy`.

**"Las imágenes no se suben"** → revisa las 3 variables de Cloudinary en `.env.local`. Las imágenes deben ser de tipo foto (jpg/png) y pesar menos de 5MB.

**"El mapa no aparece o sale en blanco"** → recarga la página; el mapa (Leaflet) solo carga en el navegador, no en el servidor, así que la primera carga puede tardar un instante.

**"npm install falla"** → confirma que tienes Node 20+ (`node --version`) y vuelve a intentar.

## Desplegarlo para que cualquiera lo use desde internet

La forma más simple con este proyecto es **Vercel** (hosting de la app) + **Neon o Supabase** (base de datos):

1. Crea la base de datos en Neon o Supabase y copia su `DATABASE_URL`.
2. Entra a [vercel.com](https://vercel.com), conecta tu cuenta de GitHub, e importa este repositorio.
3. En la configuración del proyecto en Vercel, agrega las mismas variables que tienes en `.env.local` (con la `DATABASE_URL` de producción, y `NEXT_PUBLIC_APP_URL` apuntando a la URL que te dé Vercel).
4. Despliega. Cada vez que subas cambios a la rama `main`, Vercel vuelve a desplegar solo.
5. La primera vez, corre las migraciones contra la base de datos de producción desde tu compu (apuntando temporalmente `DATABASE_URL` a la de producción):
   ```bash
   npx prisma migrate deploy
   ```

## Stack técnico (para referencia)

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4** para estilos, **Fraunces + Geist** como tipografías
- **Prisma** + **PostgreSQL** como base de datos
- **JWT** (`jose`) + **bcrypt** para autenticación
- **Cloudinary** para alojar las fotos
- **Leaflet / react-leaflet** para el mapa
- **motion** (animaciones), **sonner** (notificaciones), **lucide-react** (íconos), **zod** (validación de formularios)
- **Jest** (pruebas automáticas) + **Playwright** (capturas/verificación visual)
