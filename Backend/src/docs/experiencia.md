# Experiencia (`/api/experiencia`)

Gestiona la trayectoria laboral, freelance y personal junto con sus tecnologías asociadas (`experiencia_tecnologia`).

- **Valores válidos de `tipo` (`tipo_experiencia`):** `laboral`, `freelance`, `personal`.

---

## `GET /api/experiencia`

Lista experiencias ordenadas por `orden` ascendente y `fecha_inicio` descendente, incluyendo `tecnologias` normalizadas.

- **Acceso:** Público

### Query params

| Parámetro | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `tipo` | `string` | Opcional | `laboral`, `freelance` o `personal` |

### Respuesta exitosa (`200 OK`)

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440030",
    "empresa_o_proyecto": "Consultoría Seguridad Demo",
    "rol": "Analista de Vulnerabilidades Freelance",
    "tipo": "freelance",
    "fecha_inicio": "2025-06-01",
    "fecha_fin": null,
    "orden": 1,
    "descripcion": "Pruebas de intrusión sobre aplicaciones web y APIs REST.",
    "logros": "Remediación de hallazgos críticos de control de acceso.",
    "created_at": "2026-12-02T12:00:00.000Z",
    "updated_at": "2026-12-02T12:00:00.000Z",
    "tecnologias": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440010",
        "nombre": "Burp Suite",
        "icono_url": "https://ejemplo.com/icons/burp.svg",
        "categoria": "herramientas"
      }
    ]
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

## `GET /api/experiencia/:id`

Obtiene una experiencia por UUID con sus tecnologías asociadas.

- **Acceso:** Público

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Respuesta exitosa (`200 OK`)
Devuelve el objeto de experiencia (misma estructura que un elemento de `GET /api/experiencia`).

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | `id` no es un UUID válido |
| `403` | Origen bloqueado por CORS |
| `404` | Experiencia no encontrada |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `POST /api/experiencia`

Crea una experiencia y opcionalmente asocia tecnologías existentes en `tecnologia`. Si algún UUID de `tecnologia_ids` no existe, rechaza la operación con `400` antes de crear el registro.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Body (`application/json`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `empresa_o_proyecto` | `string` | Sí | `trim`, 1 a 200 caracteres |
| `rol` | `string` | Sí | `trim`, 1 a 150 caracteres |
| `tipo` | `string` | Sí | `laboral`, `freelance` o `personal` |
| `fecha_inicio` | `string` | Sí | Formato `YYYY-MM-DD` (fecha real) |
| `fecha_fin` | `string \| null` | Opcional | Formato `YYYY-MM-DD`; si existe, `fecha_fin >= fecha_inicio` |
| `orden` | `integer` | Opcional | Entero entre `0` y `9999` |
| `descripcion` | `string \| null` | Opcional | `trim`, máximo 5000 caracteres |
| `logros` | `string \| null` | Opcional | `trim`, máximo 5000 caracteres |
| `tecnologia_ids` | `string[]` | Opcional | Arreglo de UUIDs válidos, máximo 50 elementos (se deduplican) |

#### Ejemplo de request
```json
{
  "empresa_o_proyecto": "Auditoría SaaS Demo",
  "rol": "Pentester Web",
  "tipo": "freelance",
  "fecha_inicio": "2025-07-01",
  "fecha_fin": "2025-09-30",
  "descripcion": "Evaluación OWASP API Top 10.",
  "logros": "Reporte ejecutivo y verificación de parches.",
  "orden": 1,
  "tecnologia_ids": ["550e8400-e29b-41d4-a716-446655440010"]
}
```

### Respuesta exitosa (`201 Created`)
Devuelve la experiencia creada con `tecnologias` normalizadas.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | JSON malformado, validación Zod fallida, `fecha_fin < fecha_inicio` o alguna tecnología de `tecnologia_ids` no existe |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `PUT /api/experiencia/:id`

Actualiza parcialmente una experiencia. Si se envía `tecnologia_ids`, **reemplaza** la lista completa de tecnologías asociadas (enviar `[]` limpia las asociaciones).

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Body (`application/json`)
Mismos campos que `POST /api/experiencia`, todos opcionales (mínimo 1 campo presente). También valida `fecha_fin >= fecha_inicio` contra los valores almacenados cuando se envía solo una de las fechas.

### Respuesta exitosa (`200 OK`)
Devuelve la experiencia actualizada con `tecnologias` normalizadas.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | UUID inválido, body vacío, validación Zod fallida, fechas invertidas o tecnología inexistente |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `404` | Experiencia no encontrada |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `DELETE /api/experiencia/:id`

Elimina una experiencia existente (la cascada en PostgreSQL limpia `experiencia_tecnologia`).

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
| `404` | Experiencia no encontrada |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |
