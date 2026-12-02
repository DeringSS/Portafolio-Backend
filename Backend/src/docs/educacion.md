# Educación y Certificaciones (`/api/educacion`)

Gestiona formación académica y certificaciones técnicas (tabla `educacion_certificacion`).

- **Valores válidos de `tipo` (`tipo_educacion`):** `educacion`, `certificacion`.

---

## `GET /api/educacion`

Lista los registros ordenados por `orden` ascendente y `fecha_inicio` descendente.

- **Acceso:** Público

### Query params

| Parámetro | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `tipo` | `string` | Opcional | `educacion` o `certificacion` |

### Respuesta exitosa (`200 OK`)

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440020",
    "tipo": "certificacion",
    "institucion": "Academia Seguridad Demo",
    "titulo": "Certificación en Seguridad Web",
    "fecha_inicio": "2025-01-10",
    "fecha_fin": "2025-04-20",
    "credencial_url": "https://ejemplo.com/credencial/123",
    "logo_url": "https://ejemplo.com/logos/academia.png",
    "orden": 1,
    "created_at": "2026-12-02T12:00:00.000Z"
  }
]
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | Valor de `tipo` inválido |
| `403` | Origen bloqueado por CORS |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `GET /api/educacion/:id`

Obtiene un registro académico o certificación por UUID.

- **Acceso:** Público

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Respuesta exitosa (`200 OK`)
Devuelve el objeto del registro encontrado.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | `id` no es un UUID válido |
| `403` | Origen bloqueado por CORS |
| `404` | Registro de educación no encontrado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `POST /api/educacion`

Crea un registro en `educacion_certificacion`.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Body (`application/json`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `tipo` | `string` | Sí | `educacion` o `certificacion` |
| `institucion` | `string` | Sí | `trim`, 1 a 200 caracteres |
| `titulo` | `string` | Sí | `trim`, 1 a 200 caracteres |
| `fecha_inicio` | `string \| null` | Opcional | Formato `YYYY-MM-DD` (fecha real de calendario) |
| `fecha_fin` | `string \| null` | Opcional | Formato `YYYY-MM-DD`; si ambas existen, `fecha_fin >= fecha_inicio` |
| `credencial_url` | `string \| null` | Opcional | URL `http://` o `https://`, máximo 2048 caracteres |
| `logo_url` | `string \| null` | Opcional | URL `http://` o `https://`, máximo 2048 caracteres |
| `orden` | `integer` | Opcional | Entero entre `0` y `9999` |

#### Ejemplo de request
```json
{
  "tipo": "certificacion",
  "institucion": "Instituto Ciberseguridad Demo",
  "titulo": "Auditoría de Aplicaciones Web",
  "fecha_inicio": "2025-02-01",
  "fecha_fin": "2025-05-15",
  "credencial_url": "https://ejemplo.com/verify/abc",
  "orden": 1
}
```

### Respuesta exitosa (`201 Created`)
Devuelve el registro creado.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | JSON malformado, validación Zod fallida o `fecha_fin < fecha_inicio` |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `PUT /api/educacion/:id`

Actualiza parcialmente un registro existente. Si se envía solo una de las dos fechas (`fecha_inicio` o `fecha_fin`), también se valida la coherencia contra la fecha ya guardada en base de datos.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Body (`application/json`)
Mismos campos que `POST /api/educacion`, todos opcionales (mínimo 1 campo).

### Respuesta exitosa (`200 OK`)
Devuelve el registro actualizado.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | UUID inválido, body vacío, campos inválidos o `fecha_fin < fecha_inicio` |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `404` | Registro de educación no encontrado |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `DELETE /api/educacion/:id`

Elimina un registro existente.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Respuesta exitosa (`204 No Content`)
Sin cuerpo.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | `id` no es un UUID válido |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `404` | Registro de educación no encontrado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |
