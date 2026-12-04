# Documentación de la API — Portafolio Backend

API REST para el portafolio personal y su panel administrativo, construida con Express 5 y Supabase (PostgreSQL + Auth + RLS).

- **URL base local:** `http://localhost:4000/api`
- **Formato:** `application/json` (límite de cuerpo: `50 KB`)

---

## Tabla de Endpoints

| Método | Ruta | Auth | Descripción corta | Documento |
|---|---|---|---|---|
| `GET` | `/api/health` | Público | Estado básico del servidor (`{ "status": "ok" }`) | — |
| `POST` | `/api/auth/login` | Público | Inicia sesión de administrador y devuelve JWT | [auth.md](./auth.md) |
| `GET` | `/api/auth/me` | Admin | Verifica la sesión actual y devuelve el usuario admin | [auth.md](./auth.md) |
| `GET` | `/api/admin/resumen` | Admin | Conteos agregados para el dashboard administrativo | [admin.md](./admin.md) |
| `GET` | `/api/perfil` | Público | Obtiene el perfil público del portafolio | [perfil.md](./perfil.md) |
| `PUT` | `/api/perfil` | Admin | Actualiza los datos del perfil único | [perfil.md](./perfil.md) |
| `GET` | `/api/tecnologia` | Público | Lista tecnologías (filtro opcional `?categoria=`) | [tecnologia.md](./tecnologia.md) |
| `GET` | `/api/tecnologia/:id` | Público | Obtiene una tecnología por UUID | [tecnologia.md](./tecnologia.md) |
| `POST` | `/api/tecnologia` | Admin | Crea una nueva tecnología | [tecnologia.md](./tecnologia.md) |
| `PUT` | `/api/tecnologia/:id` | Admin | Actualiza una tecnología | [tecnologia.md](./tecnologia.md) |
| `DELETE` | `/api/tecnologia/:id` | Admin | Elimina una tecnología | [tecnologia.md](./tecnologia.md) |
| `GET` | `/api/educacion` | Público | Lista educación y certificaciones (`?tipo=`) | [educacion.md](./educacion.md) |
| `GET` | `/api/educacion/:id` | Público | Obtiene un registro académico por UUID | [educacion.md](./educacion.md) |
| `POST` | `/api/educacion` | Admin | Crea un registro de educación o certificación | [educacion.md](./educacion.md) |
| `PUT` | `/api/educacion/:id` | Admin | Actualiza un registro académico | [educacion.md](./educacion.md) |
| `DELETE` | `/api/educacion/:id` | Admin | Elimina un registro académico | [educacion.md](./educacion.md) |
| `GET` | `/api/experiencia` | Público | Lista experiencias con sus tecnologías (`?tipo=`) | [experiencia.md](./experiencia.md) |
| `GET` | `/api/experiencia/:id` | Público | Obtiene una experiencia con sus tecnologías | [experiencia.md](./experiencia.md) |
| `POST` | `/api/experiencia` | Admin | Crea una experiencia y asocia tecnologías | [experiencia.md](./experiencia.md) |
| `PUT` | `/api/experiencia/:id` | Admin | Actualiza una experiencia y/o sus tecnologías | [experiencia.md](./experiencia.md) |
| `DELETE` | `/api/experiencia/:id` | Admin | Elimina una experiencia | [experiencia.md](./experiencia.md) |
| `GET` | `/api/habilidad` | Público | Lista habilidades (`?categoria=`) | [habilidad.md](./habilidad.md) |
| `GET` | `/api/habilidad/:id` | Público | Obtiene una habilidad por UUID | [habilidad.md](./habilidad.md) |
| `POST` | `/api/habilidad` | Admin | Crea una habilidad | [habilidad.md](./habilidad.md) |
| `PUT` | `/api/habilidad/:id` | Admin | Actualiza una habilidad | [habilidad.md](./habilidad.md) |
| `DELETE` | `/api/habilidad/:id` | Admin | Elimina una habilidad | [habilidad.md](./habilidad.md) |
| `GET` | `/api/proyecto` | Público | Lista proyectos publicados con imágenes y tecnologías | [proyecto.md](./proyecto.md) |
| `GET` | `/api/proyecto/:slug` | Público | Obtiene un proyecto publicado por su `slug` | [proyecto.md](./proyecto.md) |
| `GET` | `/api/proyecto/admin` | Admin | Lista todos los proyectos (incluye `borrador`) | [proyecto.md](./proyecto.md) |
| `GET` | `/api/proyecto/admin/:id` | Admin | Obtiene cualquier proyecto por UUID (incluye `borrador`) | [proyecto.md](./proyecto.md) |
| `POST` | `/api/proyecto` | Admin | Crea un proyecto y asocia tecnologías | [proyecto.md](./proyecto.md) |
| `PUT` | `/api/proyecto/:id` | Admin | Actualiza un proyecto y/o sus tecnologías | [proyecto.md](./proyecto.md) |
| `DELETE` | `/api/proyecto/:id` | Admin | Elimina un proyecto | [proyecto.md](./proyecto.md) |
| `POST` | `/api/proyecto/:id/imagenes` | Admin | Agrega una imagen a un proyecto | [proyecto.md](./proyecto.md) |
| `PUT` | `/api/proyecto/:id/imagenes/:imagenId` | Admin | Actualiza una imagen perteneciente al proyecto | [proyecto.md](./proyecto.md) |
| `DELETE` | `/api/proyecto/:id/imagenes/:imagenId` | Admin | Elimina una imagen perteneciente al proyecto | [proyecto.md](./proyecto.md) |
| `POST` | `/api/mensaje` | Público | Envía un mensaje de contacto (rate limit + honeypot) | [mensaje.md](./mensaje.md) |
| `GET` | `/api/mensaje` | Admin | Lista mensajes recibidos (`?leido=true\|false`) | [mensaje.md](./mensaje.md) |
| `GET` | `/api/mensaje/:id` | Admin | Obtiene un mensaje por UUID | [mensaje.md](./mensaje.md) |
| `PATCH` | `/api/mensaje/:id` | Admin | Marca un mensaje como `leido` y/o `respondido` | [mensaje.md](./mensaje.md) |
| `DELETE` | `/api/mensaje/:id` | Admin | Elimina un mensaje de contacto | [mensaje.md](./mensaje.md) |
| `GET` | `/api/cv/activo` | Público | Obtiene el CV activo actual | [cv.md](./cv.md) |
| `GET` | `/api/cv` | Admin | Lista todas las versiones de CV | [cv.md](./cv.md) |
| `POST` | `/api/cv` | Admin | Registra un CV (y opcionalmente lo activa) | [cv.md](./cv.md) |
| `PATCH` | `/api/cv/:id/activar` | Admin | Activa una versión de CV y sincroniza el perfil | [cv.md](./cv.md) |
| `DELETE` | `/api/cv/:id` | Admin | Elimina un CV y su PDF en Storage | [cv.md](./cv.md) |
| `POST` | `/api/upload/imagen` | Admin | Sube una imagen a Supabase Storage (`portfolio-images`) | [upload.md](./upload.md) |
| `POST` | `/api/upload/cv` | Admin | Sube un PDF a Supabase Storage (`portfolio-cv`) | [upload.md](./upload.md) |

---

## Convenciones Generales

### 1. Autenticación (`Authorization: Bearer`)
Las rutas marcadas como **Admin** requieren el header HTTP:

```http
Authorization: Bearer <access_token>
```

El middleware `requireAuth`:
1. Verifica que el token JWT sea válido mediante Supabase Auth (`supabase.auth.getUser(token)`).
2. Comprueba en `public.usuarios` que el usuario exista y tenga `rol = 'admin'`.
3. Crea un cliente autenticado (`req.supabase`) con el token del usuario para que todas las operaciones en PostgreSQL apliquen Row Level Security (RLS) con su identidad real.

### 2. Regla de visibilidad de borradores (`proyecto`)
Los proyectos con `estado = "borrador"` —así como sus filas relacionadas en `proyecto_imagen` y `proyecto_tecnologia`— **nunca son visibles** para visitantes anónimos, ni en el listado público (`GET /api/proyecto`) ni en el detalle por slug (`GET /api/proyecto/:slug`, donde responden `404`), ni mediante consultas directas con la clave anónima gracias a RLS. Solo un administrador autenticado puede consultarlos a través de `GET /api/proyecto/admin` y `GET /api/proyecto/admin/:id`.

### 3. Formato estándar de errores
Todas las respuestas de error devuelven JSON sin filtrar trazas ni mensajes internos de base de datos:

```json
{
  "error": "Datos de entrada inválidos",
  "details": [
    {
      "path": "email",
      "message": "Email inválido"
    }
  ]
}
```

El campo `details` solo se incluye en errores de validación (`400`).

| Código | Significado | Cuándo ocurre |
|---|---|---|
| `400` | Bad Request | JSON malformado, parámetros/query/body inválidos (Zod), fecha invertida, tecnología relacionada inexistente o formato inválido en PostgreSQL |
| `401` | Unauthorized | Header `Authorization: Bearer` ausente/malformado, token inválido/expirado o credenciales incorrectas en login |
| `403` | Forbidden | Origen bloqueado por CORS, usuario autenticado sin rol `admin` o permiso denegado por RLS |
| `404` | Not Found | Ruta inexistente o recurso (`id`/`slug`/`imagenId`) no encontrado (o proyecto en borrador consultado públicamente) |
| `409` | Conflict | Violación de restricción única (`tecnologia.nombre` o `proyecto.slug` duplicado) |
| `413` | Payload Too Large | El cuerpo de la petición supera `50 KB` |
| `429` | Too Many Requests | Se excedió alguno de los límites de tasa configurados |
| `500` | Internal Server Error | Error inesperado del servidor |

### 4. Rate Limits
Todas las respuestas bajo `/api/*` (excepto `/api/health`) incluyen headers estándar (`RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`).

| Limitador | Alcance | Ventana | Límite | Notas |
|---|---|---|---|---|
| `generalLimiter` | Todas las rutas `/api/*` excepto `/api/health` | 15 minutos | 100 peticiones por IP | Excluye `/api/health` para no bloquear health checks de Render/PaaS |
| `loginLimiter` | `POST /api/auth/login` | 15 minutos | 5 intentos por IP | `skipSuccessfulRequests: true` (los inicios exitosos no consumen cuota) |
| `contactLimiter` | `POST /api/mensaje` | 60 minutos | 5 envíos por IP | Protección antispam en formulario de contacto |
