# Perfil (`/api/perfil`)

Administra la información principal del portafolio. La tabla `perfil` funciona como **singleton de 1 fila** (el backend resuelve automáticamente el `id` único existente al actualizar).

---

## `GET /api/perfil`

Devuelve el perfil público del portafolio.

- **Acceso:** Público
- **Parámetros / Query / Body:** Ninguno

### Respuesta exitosa (`200 OK`)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "nombre": "Alex Demo",
  "rol_titulo": "Analista de Vulnerabilidades y Pentester",
  "frase_diferenciadora": "Ayudo a equipos a detectar y remediar fallos antes que los atacantes.",
  "bio_corta": "Especialista en seguridad ofensiva web y APIs.",
  "bio_larga": "Experiencia en auditorías OWASP Top 10, revisión de control de acceso y hardening cloud.",
  "foto_url": "https://ejemplo.com/avatar.png",
  "cta_texto": "Solicitar auditoría",
  "cta_link": "#contacto",
  "email": "contacto@ejemplo.com",
  "github_url": "https://github.com/usuario-demo",
  "linkedin_url": "https://linkedin.com/in/usuario-demo",
  "cv_url_activo": "https://ejemplo.com/cv-demo.pdf",
  "created_at": "2026-07-30T15:00:00.000Z",
  "updated_at": "2026-12-02T12:00:00.000Z"
}
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `403` | Origen bloqueado por CORS |
| `404` | No existe ningún registro en `perfil` |
| `429` | Límite general de peticiones excedido |
| `500` | Error interno del servidor |

---

## `PUT /api/perfil`

Actualiza uno o más campos del perfil único usando `req.supabase` (protegido por RLS con `public.es_admin()`).

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)
- **Parámetros / Query:** Ninguno

### Body (`application/json`)

Debe incluirse **al menos un campo válido**. Los campos opcionales que aceptan `null` convierten `""` (string vacío) a `null`.

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `nombre` | `string` | Opcional | `trim`, 1 a 150 caracteres (no acepta `null`) |
| `rol_titulo` | `string` | Opcional | `trim`, 1 a 150 caracteres (no acepta `null`) |
| `frase_diferenciadora` | `string \| null` | Opcional | `trim`, máximo 300 caracteres |
| `bio_corta` | `string \| null` | Opcional | `trim`, máximo 600 caracteres |
| `bio_larga` | `string \| null` | Opcional | `trim`, máximo 5000 caracteres |
| `foto_url` | `string \| null` | Opcional | URL válida `http://` o `https://`, máximo 2048 caracteres |
| `cta_texto` | `string \| null` | Opcional | `trim`, máximo 100 caracteres |
| `cta_link` | `string \| null` | Opcional | URL `http://`/`https://` o ruta relativa segura (`#seccion`, `/ruta`), máximo 2048 caracteres |
| `email` | `string \| null` | Opcional | `trim`, email válido, máximo 255 caracteres |
| `github_url` | `string \| null` | Opcional | URL válida `http://` o `https://`, máximo 2048 caracteres |
| `linkedin_url` | `string \| null` | Opcional | URL válida `http://` o `https://`, máximo 2048 caracteres |
| `cv_url_activo` | `string \| null` | Opcional | URL válida `http://` o `https://`, máximo 2048 caracteres |

#### Ejemplo de request
```json
{
  "frase_diferenciadora": "Auditoría de seguridad web, APIs y hardening cloud.",
  "cta_link": "#contacto"
}
```

### Respuesta exitosa (`200 OK`)

Devuelve el objeto completo del perfil actualizado (misma estructura que `GET /api/perfil`).

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | JSON malformado, body vacío o campos inválidos (por ejemplo URL `javascript:`) |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Usuario sin rol `admin`, RLS denegado o CORS bloqueado |
| `404` | No existe registro en `perfil` para actualizar |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general de peticiones excedido |
| `500` | Error interno del servidor |
