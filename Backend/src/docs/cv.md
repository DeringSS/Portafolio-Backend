# Currículum Vitae (`/api/cv`)

Gestiona las versiones del CV en PDF y el enlace público activo (sincronizando `perfil.cv_url_activo` automáticamente al activar o eliminar un CV activo).

---

## `GET /api/cv/activo`

Devuelve la versión actualmente activa (`activo = true`). Protegido por RLS para exponer únicamente el CV activo al público.

- **Acceso:** Público

### Respuesta exitosa (`200 OK`)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440070",
  "archivo_url": "https://tu-proyecto.supabase.co/storage/v1/object/public/portfolio-cv/cv/uuid.pdf",
  "version": "v2.0 - Ciberseguridad 2026",
  "activo": true,
  "fecha_subida": "2026-12-04T15:00:00.000Z"
}
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `403` | Origen bloqueado por CORS |
| `404` | No hay ningún CV activo configurado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `GET /api/cv`

Lista todas las versiones de CV registradas (activas primero, luego por `fecha_subida` descendente).

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Respuesta exitosa (`200 OK`)
Arreglo de registros de `cv`.

---

## `POST /api/cv`

Registra una nueva versión de CV (normalmente usando la URL devuelta por `POST /api/upload/cv`). Si `activo = true`, desactiva la versión previa y actualiza `perfil.cv_url_activo`.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Body (`application/json`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `archivo_url` | `string` | Sí | URL válida `http://` o `https://`, máximo 2048 caracteres |
| `version` | `string \| null` | Opcional | `trim`, máximo 100 caracteres |
| `activo` | `boolean` | Opcional | Default `false` |

### Respuesta exitosa (`201 Created`)
Devuelve el registro creado.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | JSON malformado o validación Zod fallida |
| `401` | Token ausente, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `PATCH /api/cv/:id/activar`

Marca una versión existente de CV como activa (`activo = true`), desactiva las demás y sincroniza `perfil.cv_url_activo`.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Respuesta exitosa (`200 OK`)
Devuelve el registro activado.

### Códigos de error posibles
`400` (UUID inválido), `401`, `403`, `404` (CV no encontrado), `429`, `500`.

---

## `DELETE /api/cv/:id`

Elimina un registro de CV. Si era el activo, limpia `perfil.cv_url_activo` (`null`); si el archivo reside en el bucket `portfolio-cv`, también intenta eliminarlo de Supabase Storage.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Respuesta exitosa (`204 No Content`)
Sin cuerpo.

### Códigos de error posibles
`400` (UUID inválido), `401`, `403`, `404` (CV no encontrado), `429`, `500`.
