# Portafolio Full Stack — Dering Salazar

Monorepo de mi portafolio profesional y su panel administrativo (CMS), construido con **React 19 + Tailwind CSS v4** en el frontend y **Node.js + Express 5 + Supabase (PostgreSQL, Auth, RLS y Storage)** en el backend.

- **Demo en vivo:** [portafolio-back-front-6oos.vercel.app](https://portafolio-back-front-6oos.vercel.app)
- **Documentación completa de la API:** [Backend/src/docs/index.md](./Backend/src/docs/index.md)

---

## Características principales

### Sitio público
- **Internacionalización (i18n):** soporte completo en español (`/es`) e inglés (`/en`) con `i18next` y `react-i18next`.
- **Tema claro y oscuro:** diseño responsivo con persistencia de preferencia (`Obsidian & Cobalt Slate`).
- **Contenido dinámico desde base de datos:** perfil, proyectos clasificados por tipo/área, tecnologías, habilidades, experiencia, educación y versión activa del CV en PDF.
- **Formulario de contacto protegido:** rate limiting dedicado, campo honeypot antispam y notificaciones por correo mediante **Resend**.

### Panel administrativo y backend
- **Autenticación segura:** validación de JWT con Supabase Auth (`requireAuth`) y verificación de rol `admin` en base de datos.
- **Row Level Security (RLS):** separación estricta de visibilidad entre proyectos `borrador` y `publicado` a nivel de PostgreSQL.
- **Gestión de archivos:** carga validada de imágenes y CV en PDF hacia Supabase Storage (`portfolio-images`, `portfolio-cv`) con limpieza automática al actualizar o eliminar registros.
- **Hardening HTTP:** validación de entradas y entorno con **Zod v4**, cabeceras de seguridad con **Helmet**, control estricto de **CORS** y **rate limiting** escalonado por endpoint.
- **Pruebas automatizadas:** suite de smoke tests del backend con el runner nativo de Node (`node --test`).

---

## Stack tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, React Router v7, Framer Motion 12, i18next, Lucide React |
| **Backend** | Node.js (ESM), Express 5, Supabase (`@supabase/supabase-js`), Zod v4, Helmet, CORS, Multer, Morgan, express-rate-limit |
| **Base de datos y servicios** | PostgreSQL (Supabase + migraciones SQL + RLS), Supabase Auth & Storage, Resend (notificaciones por correo) |
| **Despliegue** | Vercel (Frontend) + servidor Node.js (Backend) |

---

## Estructura del proyecto

```text
Portafolio/
├── Backend/
│   ├── index.js
│   ├── src/
│   │   ├── app.js
│   │   ├── config/          # Validación de entorno (Zod) y cliente Supabase
│   │   ├── controllers/     # Controladores por recurso
│   │   ├── docs/            # Documentación detallada de endpoints REST
│   │   ├── middleware/      # Auth JWT, validación, rate limits y manejo de errores
│   │   ├── models/          # Acceso a datos y limpieza de Storage
│   │   ├── routes/          # Rutas /api/*
│   │   ├── services/        # Lógica de negocio y notificaciones (Resend)
│   │   └── utils/           # Errores tipados y validadores de archivos
│   ├── supabase/migrations/ # Esquema inicial y hardening RLS/índices
│   └── tests/smoke.test.js  # Pruebas automatizadas del backend
└── Frontend/
    ├── index.html
    ├── public/              # Identidad visual, iconos y OG image
    └── src/
        ├── i18n/locales/    # Traducciones ES / EN
        └── pages/           # Vistas públicas y dashboard administrativo
```

---

## Variables de entorno

### Backend (`Backend/.env`)
| Variable | Requerida | Descripción |
| :--- | :---: | :--- |
| `SUPABASE_URL` | Sí | URL del proyecto Supabase (`https://...`) |
| `SUPABASE_ANON_KEY` | Sí | Clave pública anónima de Supabase |
| `CORS_ORIGIN` | En prod | Orígenes permitidos separados por coma (en dev usa `localhost:5173` y `localhost:3000`) |
| `PORT` | No | Puerto del servidor (por defecto `4000`) |
| `NODE_ENV` | No | `development`, `production` o `test` |
| `TRUST_PROXY` | No | Configuración de proxy inverso para rate limiting |
| `RESEND_API_KEY` | No | API key de Resend para notificaciones de nuevos mensajes |
| `CONTACT_NOTIFY_EMAIL` | No | Correo destino de las notificaciones de contacto |
| `CONTACT_NOTIFY_FROM` | No | Remitente configurado en Resend |

### Frontend (`Frontend/.env`)
| Variable | Requerida | Descripción |
| :--- | :---: | :--- |
| `VITE_API_URL` | No | URL base del backend (por defecto `http://localhost:4000/api`) |

---

## Instalación y ejecución local

### 1. Backend
```bash
cd Backend
npm install
npm run dev
```

Ejecutar pruebas del backend:
```bash
cd Backend
npm test
```

### 2. Frontend
```bash
cd Frontend
npm install
npm run dev
```

Compilar versión de producción:
```bash
cd Frontend
npm run build
```

---

## Autor

**Dering Salazar** — Estudiante de Ingeniería en TI y Desarrollador Full Stack (Costa Rica)
- Portafolio: [portafolio-back-front-6oos.vercel.app](https://portafolio-back-front-6oos.vercel.app)
- GitHub: [@DeringSS](https://github.com/DeringSS)
