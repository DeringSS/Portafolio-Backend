# Portafolio Web — Frontend

Interfaz pública y panel administrativo (`/admin`) del portafolio enfocado en ciberseguridad y análisis de vulnerabilidades.

## Stack

- **Framework:** React 19 + Vite 6
- **Estilos:** Tailwind CSS v4 (`#131313` carbón, `#E6B766` dorado, `#D33636` carmesí, tipografía serif)
- **Animaciones:** Framer Motion (`reducedMotion="user"`)
- **Rutas e iconos:** React Router v7 + Lucide React

## Instalación y desarrollo local

```bash
cd Frontend
npm install
cp .env.example .env
npm run dev
```

Abre `http://localhost:5173`. Asegúrate de tener el backend corriendo en `http://localhost:4000` (o ajusta `VITE_API_URL` en `.env`).

## Scripts

| Script | Uso |
|---|---|
| `npm run dev` | Servidor de desarrollo Vite |
| `npm run build` | Compila la aplicación optimizada en `dist/` |
| `npm run preview` | Sirve `dist/` localmente para probar el build de producción |

## Variables de entorno

| Variable | Obligatoria | Ejemplo | Descripción |
|---|---|---|---|
| `VITE_API_URL` | **Sí** | `http://localhost:4000/api` | URL base del backend API (sin barra final) |

## Rutas principales

- **Sitio público:** `/`, `/sobre-mi`, `/proyectos`, `/proyectos/:slug`, `/experiencia`, `/habilidades`, `/educacion`, `/contacto`, `*` (404)
- **Panel administrativo:** `/admin/login` y rutas protegidas bajo `/admin` (`/admin`, `/admin/perfil`, `/admin/proyectos`, `/admin/tecnologias`, `/admin/experiencia`, `/admin/habilidades`, `/admin/educacion`, `/admin/cv`, `/admin/mensajes`)

## Despliegue en Vercel (monorepo)

1. Conecta el repositorio en **Vercel** y selecciona **Root Directory:** `Frontend`.
2. Configura la variable de entorno `VITE_API_URL` apuntando a tu backend en Render (sin barra final, ej. `https://tu-backend.onrender.com/api`).
3. El archivo `vercel.json` ya incluye el rewrite SPA para que las rutas de React Router (como `/proyectos/:slug` o `/admin`) no devuelvan 404 al recargar.
4. Una vez obtengas tu dominio de Vercel (`https://tu-portafolio.vercel.app`), actualiza la variable `CORS_ORIGIN` en Render con esa URL exacta.
