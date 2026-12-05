# Habilidad (`/api/habilidad`)

Gestiona las habilidades técnicas mostradas en el portafolio.

- **Valores válidos de `categoria` (`categoria_habilidad` / Área):** `frontend`, `backend`, `fullstack`, `devops`, `base_datos`, `herramientas`, `ciberseguridad`, `movil`, `ia`, `otros`.
- **Valores válidos de `tipo` (`tipo_tecnologia`):** `lenguaje`, `framework`, `libreria`, `base_datos`, `herramienta`, `plataforma`, `otros` (por defecto `'herramienta'`).

---

## `GET /api/habilidad`

Lista habilidades ordenadas por `orden` ascendente y `nombre` ascendente.

- **Acceso:** Público

### Query params

| Parámetro | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `categoria` | `string` | Opcional | `frontend`, `backend`, `fullstack`, `devops`, `base_datos`, `herramientas`, `ciberseguridad`, `movil`, `ia`, `otros` |
| `tipo` | `string` | Opcional | `lenguaje`, `framework`, `libreria`, `base_datos`, `herramienta`, `plataforma`, `otros` |

### Respuesta exitosa (`200 OK`)

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440040",
    "nombre": "Análisis OWASP Top 10",
    "categoria": "ciberseguridad",
    "tipo": "herramienta",
    "nivel": 5,
    "anos_uso": 3,
    "icono_url": "https://ejemplo.com/icons/owasp.svg",
    "orden": 1,
    "created_at": "2026-12-02T12:00:00.000Z"
  }
]
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | Valor de `categoria` inválido |
| `403` | Origen bloqueado por CORS |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `GET /api/habilidad/:id`

Obtiene una habilidad por UUID.

- **Acceso:** Público

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Respuesta exitosa (`200 OK`)
Devuelve el objeto de la habilidad encontrada.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | `id` no es un UUID válido |
| `403` | Origen bloqueado por CORS |
| `404` | Habilidad no encontrada |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `POST /api/habilidad`

Crea una nueva habilidad.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Body (`application/json`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `nombre` | `string` | Sí | `trim`, 1 a 100 caracteres |
| `categoria` | `string` | Sí | `frontend`, `backend`, `fullstack`, `devops`, `base_datos`, `herramientas`, `ciberseguridad`, `movil`, `ia`, `otros` |
| `tipo` | `string` | Opcional | `lenguaje`, `framework`, `libreria`, `base_datos`, `herramienta`, `plataforma`, `otros` (default `'herramienta'`) |
| `nivel` | `integer \| null` | Opcional | Entero entre `1` y `5` |
| `anos_uso` | `integer \| null` | Opcional | Entero entre `0` y `60` |
| `icono_url` | `string \| null` | Opcional | URL `http://` o `https://`, máximo 2048 caracteres |
| `orden` | `integer` | Opcional | Entero entre `0` y `9999` |

#### Ejemplo de request
```json
{
  "nombre": "Pentesting Web",
  "categoria": "herramientas",
  "nivel": 4,
  "anos_uso": 2,
  "icono_url": "https://ejemplo.com/icons/pentest.svg",
  "orden": 1
}
```

### Respuesta exitosa (`201 Created`)
Devuelve la habilidad creada.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | JSON malformado o validación Zod fallida (ej. `nivel: 6` o `anos_uso: -1`) |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `PUT /api/habilidad/:id` y `PATCH /api/habilidad/:id`

Actualiza parcialmente una habilidad existente.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Body (`application/json`)
Mismos campos que `POST /api/habilidad`, todos opcionales (mínimo 1 campo).

### Respuesta exitosa (`200 OK`)
Devuelve la habilidad actualizada.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | UUID inválido, body vacío o validación Zod fallida |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `404` | Habilidad no encontrada |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `DELETE /api/habilidad/:id`

Elimina una habilidad existente.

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
| `404` | Habilidad no encontrada |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |
