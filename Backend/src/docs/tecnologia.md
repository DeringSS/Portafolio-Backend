# Tecnología (`/api/tecnologia`)

Catálogo de herramientas, lenguajes y plataformas reutilizadas en experiencias y proyectos.

- **Valores válidos de `categoria` (`categoria_tecnologia` / Área):** `frontend`, `backend`, `fullstack`, `devops`, `base_datos`, `herramientas`, `ciberseguridad`, `movil`, `ia`, `otros`.
- **Valores válidos de `tipo` (`tipo_tecnologia`):** `lenguaje`, `framework`, `libreria`, `base_datos`, `herramienta`, `plataforma`, `otros` (por defecto `'herramienta'`).

---

## `GET /api/tecnologia`

Lista todas las tecnologías ordenadas por `categoria` y `nombre`.

- **Acceso:** Público

### Query params

| Parámetro | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `categoria` | `string` | Opcional | Uno de: `frontend`, `backend`, `fullstack`, `devops`, `base_datos`, `herramientas`, `ciberseguridad`, `movil`, `ia`, `otros` |
| `tipo` | `string` | Opcional | Uno de: `lenguaje`, `framework`, `libreria`, `base_datos`, `herramienta`, `plataforma`, `otros` |

### Respuesta exitosa (`200 OK`)

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440010",
    "nombre": "Burp Suite",
    "icono_url": "https://ejemplo.com/icons/burp.svg",
    "categoria": "ciberseguridad",
    "tipo": "herramienta",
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

## `GET /api/tecnologia/:id`

Obtiene el detalle de una tecnología por su UUID.

- **Acceso:** Público

### Parámetros de ruta

| Parámetro | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `id` | `string` | Sí | UUID válido |

### Respuesta exitosa (`200 OK`)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440010",
  "nombre": "Burp Suite",
  "icono_url": "https://ejemplo.com/icons/burp.svg",
  "categoria": "herramientas",
  "created_at": "2026-12-02T12:00:00.000Z"
}
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | `id` no es un UUID válido |
| `403` | Origen bloqueado por CORS |
| `404` | Tecnología no encontrada |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `POST /api/tecnologia`

Crea una nueva tecnología. El campo `nombre` es único en base de datos.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Body (`application/json`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `nombre` | `string` | Sí | `trim`, 1 a 100 caracteres, único |
| `categoria` | `string` | Sí | Enum: `frontend`, `backend`, `fullstack`, `devops`, `base_datos`, `herramientas`, `ciberseguridad`, `movil`, `ia`, `otros` |
| `tipo` | `string` | Opcional | Enum: `lenguaje`, `framework`, `libreria`, `base_datos`, `herramienta`, `plataforma`, `otros` (default `'herramienta'`) |
| `icono_url` | `string \| null` | Opcional | URL `http://` o `https://`, máximo 2048 caracteres (`""` se guarda como `null`) |

#### Ejemplo de request
```json
{
  "nombre": "Nmap",
  "categoria": "herramientas",
  "icono_url": "https://ejemplo.com/icons/nmap.svg"
}
```

### Respuesta exitosa (`201 Created`)

Devuelve el objeto creado con su `id` y `created_at`.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | JSON malformado o validación Zod fallida |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `409` | Ya existe una tecnología con ese `nombre` (`23505`) |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `PUT /api/tecnologia/:id` y `PATCH /api/tecnologia/:id`

Actualiza una tecnología existente. Debe enviarse al menos un campo.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Body (`application/json`)
Acepta `nombre`, `categoria` e `icono_url` con las mismas reglas de `POST /api/tecnologia`, todos opcionales (mínimo 1 campo presente).

### Respuesta exitosa (`200 OK`)
Devuelve la tecnología actualizada.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | UUID inválido, JSON malformado, body vacío o campos inválidos |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `404` | Tecnología no encontrada |
| `409` | Ya existe otra tecnología con ese `nombre` |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `DELETE /api/tecnologia/:id`

Elimina una tecnología existente (verifica que se haya eliminado una fila).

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
| `404` | Tecnología no encontrada |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |
