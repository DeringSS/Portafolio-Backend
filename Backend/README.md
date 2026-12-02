# Portafolio Web — Backend API

API REST para el portafolio web personal y su panel de administración (perfil de analista de vulnerabilidades / ciberseguridad).

## Stack tecnológico

- **Runtime y Framework:** Node.js (ESM) + Express 5
- **Base de datos y Auth:** Supabase (PostgreSQL + Supabase Auth + Row Level Security), sin ORM (`@supabase/supabase-js`)
- **Validación y seguridad:** Zod, Helmet, CORS por lista blanca, `express-rate-limit`, Morgan

## Arquitectura

Cada recurso sigue el patrón **`model -> service -> controller -> route`**:

- **Lecturas públicas:** utilizan el cliente anónimo sin estado (`supabase` en `src/config/supabaseClient.js`), respetando las políticas públicas de RLS.
- **Operaciones protegidas (admin):** el middleware `requireAuth` valida el JWT contra Supabase Auth, verifica `rol = 'admin'` en `public.usuarios` y adjunta un cliente autenticado por petición en `req.supabase`. Todas las escrituras y lecturas administrativas usan `req.supabase` (nunca `service_role`) para que PostgreSQL aplique RLS con la identidad real del usuario.

## Estructura de carpetas

```text
Backend/
├── index.js                      # Punto de entrada y apagado limpio (SIGINT/SIGTERM)
├── package.json
├── .env.example                  # Plantilla de variables de entorno (sin secretos)
├── src/
│   ├── app.js                    # Middlewares globales, rutas y manejo de errores
│   ├── config/
│   │   ├── env.js                # Validación fail-fast de variables de entorno con Zod
│   │   └── supabaseClient.js     # Clientes stateless anónimo y autenticado
│   ├── controllers/              # Capa HTTP (status codes y delegación a services)
│   ├── docs/                     # Documentación Markdown de todos los endpoints
│   ├── middleware/               # auth, validate (Zod), rateLimit, error y 404
│   ├── models/                   # Consultas directas a Supabase
│   ├── routes/                   # Definición de rutas y esquemas Zod por recurso
│   ├── services/                 # Lógica de negocio y normalización de respuestas
│   └── utils/                    # AppError y validadores comunes (UUID, URLs, fechas)
├── tests/
│   └── smoke.test.js             # Pruebas automáticas de humo (node --test)
└── supabase/
    ├── config.toml               # Configuración local de Supabase CLI
    ├── verify_rls.sql            # Consultas de auditoría pre y post migración
    └── migrations/               # Migraciones SQL ordenadas por timestamp
```

---

## Requisitos e instalación

- **Node.js:** v20+ (probado con v22.15.0)
- **Proyecto en Supabase:** con PostgreSQL y Auth habilitados

```bash
cd Backend
npm install
cp .env.example .env
```

Completa `.env` con las credenciales públicas de tu proyecto Supabase y los orígenes permitidos para CORS.

## Scripts disponibles

| Script | Comando | Uso |
|---|---|---|
| `npm run dev` | `nodemon index.js` | Servidor en modo desarrollo con recarga automática |
| `npm start` | `node index.js` | Ejecución en producción |
| `npm test` | `node --test tests/smoke.test.js` | Ejecuta pruebas locales de humo, seguridad y RLS |

---

## Variables de entorno

Definidas en `.env.example` y validadas al arranque en `src/config/env.js`:

| Variable | Obligatoria | Valor por defecto | Descripción |
|---|---|---|---|
| `NODE_ENV` | No | `development` | Entorno de ejecución: `development`, `production` o `test` |
| `PORT` | No | `4000` | Puerto HTTP donde escucha Express (`1` a `65535`) |
| `SUPABASE_URL` | **Sí** | — | URL del proyecto Supabase (`https://...`) |
| `SUPABASE_ANON_KEY` | **Sí** | — | Clave pública/anon (`anon` / publishable) de Supabase. **Nunca** usar `service_role` |
| `CORS_ORIGIN` | **Sí en producción** | `http://localhost:5173,http://localhost:3000` (en dev) | Lista blanca de orígenes permitidos separados por coma (ej. dominio del frontend en Vercel) |
| `TRUST_PROXY` | No | `1` en producción / `false` en dev | Configuración de `trust proxy` en Express para obtener la IP real detrás de proxy inverso en `express-rate-limit` |

---

## Migraciones de base de datos

El directorio `supabase/migrations/` contiene las migraciones en orden cronológico:

1. `20260730000000_initial_schema.sql` — Esquema inicial, tablas, triggers y políticas base.
2. `20261202000001_harden_rls_admin_policies.sql` — Función `public.es_admin()`, cierre de escalada en `usuarios` y políticas admin en tablas núcleo.
3. `20261202000002_add_text_columns_proyecto_experiencia.sql` — Columnas de texto base en español para `proyecto` y `experiencia`.
4. `20261202000003_close_phase2_policies.sql` — Cierre de políticas admin en tablas de fase 2 y revocación de permisos sobrantes en `usuarios`.

### Cómo aplicarlas

- **Opción A (SQL Editor de Supabase):** ejecuta cada archivo en orden numérico desde el SQL Editor del Dashboard.
- **Opción B (Supabase CLI):** ejecuta `supabase db push` desde `Backend/`.

> **Advertencia importante sobre historial de migraciones:**
> Las migraciones `20261202000001` y `20261202000003` (y cualquier otra aplicada a mano desde el SQL Editor) **no quedan registradas automáticamente** en la tabla de historial de Supabase CLI. Si vas a usar `supabase db push` en el futuro, repara primero el historial para que la CLI no intente reaplicarlas:
> ```bash
> supabase migration repair --status applied 20261202000001
> supabase migration repair --status applied 20261202000002
> supabase migration repair --status applied 20261202000003
> ```

---

## Configuración inicial de Supabase

1. **Desactivar registros públicos:** en Supabase Dashboard → *Authentication → Providers / Sign In / User Signups*, deshabilita **"Allow new users to sign up"** (en local ya está `enable_signup = false` en `supabase/config.toml`).
2. **Crear usuario administrador:** crea tu cuenta manualmente desde *Authentication → Users → Add user*.
3. **Asignar rol `admin` en `public.usuarios`:** inserta la fila vinculada con el mismo UUID de `auth.users`:
   ```sql
   INSERT INTO public.usuarios (id, nombre, rol)
   VALUES ('UUID-DE-AUTH-USERS', 'Tu Nombre', 'admin');
   ```
4. **Verificar políticas RLS:** ejecuta las consultas de `supabase/verify_rls.sql` en el SQL Editor. La consulta de auditoría de residuos debe devolver **0 filas**.

---

## Medidas de seguridad implementadas

- **RLS con verificación de rol (`public.es_admin()`):** todas las tablas núcleo tienen RLS activo; las escrituras y lecturas sensibles exigen que `auth.uid()` exista en `public.usuarios` con `rol = 'admin'`, y se eliminó la política `UPDATE` en `usuarios` para impedir auto-promoción de rol.
- **Cliente Supabase sin estado (`persistSession: false`):** evita que un `signInWithPassword` contamine las lecturas anónimas posteriores.
- **AuthZ en API (`requireAuth`):** valida el JWT y vuelve a verificar `rol === 'admin'` en `public.usuarios`.
- **Rate limiting (`express-rate-limit`):** límite general (`100 req / 15 min`), login (`5 fallos / 15 min`) y contacto (`5 envíos / 60 min`).
- **CORS restringido y Helmet:** lista blanca estricta de orígenes (`CORS_ORIGIN`), headers de seguridad HTTP y deshabilitación de `X-Powered-By`.
- **Validación Zod y anti-XSS/Honeypot:** validación de UUIDs, enums, fechas, URLs solo `http`/`https`, bloqueo de `<`/`>` y campo honeypot en contacto, más límite de body de `50 KB`.
- **Error handler central:** mapeo seguro de códigos PostgreSQL/PostgREST (`400`, `403`, `404`, `409`) sin exponer mensajes internos ni trazas al cliente.

---

## Documentación de la API

Consulta el índice completo y el detalle de cada recurso en [src/docs/index.md](./src/docs/index.md).
