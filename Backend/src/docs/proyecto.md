# Proyecto (`/api/proyecto`)

Gestiona los proyectos del portafolio, sus tecnologías (`proyecto_tecnologia`) y sus imágenes (`proyecto_imagen`).

- **Valores válidos de `estado` (`estado_enum`):** `borrador`, `publicado`.
- **Valores válidos de `tipo_equipo` (`tipo_equipo`):** `solo`, `equipo`.
- **Seguridad y privacidad:**
  - Los proyectos con `estado = "borrador"` (incluyendo sus imágenes y tecnologías) **solo son visibles en las rutas `/admin` con token válido de administrador**. Las rutas públicas solo muestran proyectos `publicado`.
  - El campo `vistas` no se expone ni se incrementa en esta versión (pertenece a la fase de analytics).

---

## `GET /api/proyecto`

Lista únicamente los proyectos con `estado = "publicado"`, ordenados por `orden` ascendente, `fecha_inicio` descendente y `created_at` descendente, incluyendo `imagenes` ordenadas y `tecnologias` normalizadas.

- **Acceso:** Público

### Query params

| Parámetro | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `destacado` | `string` | Opcional | `"true"` o `"false"` |
| `categoria` | `string` | Opcional | `trim`, 1 a 100 caracteres |

### Respuesta exitosa (`200 OK`)

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440050",
    "slug": "auditoria-api-demo",
    "categoria": "Ciberseguridad",
    "titulo": "Auditoría de Seguridad API Demo",
    "descripcion_corta": "Pentesting caja gris sobre microservicios REST.",
    "descripcion": "Evaluación integral de autenticación y autorización.",
    "problema": "Riesgo de acceso indebido por objeto (IDOR).",
    "solucion": "Validación de ownership en cada recurso.",
    "resultado": "Mitigación completa previa a salida a producción.",
    "retos_tecnicos": "Ejecución controlada sin afectar staging.",
    "repo_url": "https://github.com/usuario-demo/auditoria-demo",
    "demo_url": null,
    "gif_demo_url": null,
    "tiempo_desarrollo": "3 semanas",
    "tipo_equipo": "solo",
    "destacado": true,
    "estado": "publicado",
    "orden": 1,
    "og_image_url": "https://ejemplo.com/og-demo.png",
    "fecha_inicio": "2025-02-01",
    "fecha_fin": "2025-02-22",
    "created_at": "2026-12-02T12:00:00.000Z",
    "updated_at": "2026-12-02T12:00:00.000Z",
    "imagenes": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440051",
        "url": "https://ejemplo.com/captura-1.png",
        "caption": "Arquitectura asegurada",
        "orden": 1
      }
    ],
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
| `400` | Parámetros de query inválidos |
| `403` | Origen bloqueado por CORS |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `GET /api/proyecto/:slug`

Obtiene el detalle de un proyecto **publicado** a partir de su `slug`. Si el proyecto no existe o está en `borrador`, responde `404`.

- **Acceso:** Público

### Parámetros de ruta

| Parámetro | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `slug` | `string` | Sí | Formato `kebab-case` (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), 2 a 120 caracteres, distinto de `"admin"` |

### Respuesta exitosa (`200 OK`)
Devuelve el objeto completo del proyecto publicado (con `imagenes` y `tecnologias`, sin `vistas`).

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | `slug` no cumple formato `kebab-case` o usa palabra reservada `"admin"` |
| `403` | Origen bloqueado por CORS |
| `404` | Proyecto no encontrado o en estado `borrador` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `GET /api/proyecto/admin`

Lista todos los proyectos (tanto `borrador` como `publicado`). Declarada antes de `/:slug`.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Query params

| Parámetro | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `estado` | `string` | Opcional | `borrador` o `publicado` |
| `destacado` | `string` | Opcional | `"true"` o `"false"` |
| `categoria` | `string` | Opcional | `trim`, 1 a 100 caracteres |

### Respuesta exitosa (`200 OK`)
Arreglo de proyectos con `imagenes` y `tecnologias`.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | Parámetros de query inválidos |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `GET /api/proyecto/admin/:id`

Obtiene cualquier proyecto por UUID (incluyendo `borrador`).

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Respuesta exitosa (`200 OK`)
Objeto del proyecto con `imagenes` y `tecnologias`.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | `id` no es un UUID válido |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `404` | Proyecto no encontrado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `POST /api/proyecto`

Crea un nuevo proyecto y opcionalmente asocia tecnologías existentes mediante `tecnologia_ids`.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Body (`application/json`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `slug` | `string` | Sí | `kebab-case`, 2 a 120 caracteres, distinto de `"admin"`, único |
| `categoria` | `string` | Sí | `trim`, 1 a 100 caracteres |
| `titulo` | `string` | Sí | `trim`, 1 a 200 caracteres |
| `descripcion_corta` | `string` | Sí | `trim`, 1 a 500 caracteres |
| `descripcion` | `string \| null` | Opcional | `trim`, máximo 10000 caracteres |
| `problema` | `string \| null` | Opcional | `trim`, máximo 5000 caracteres |
| `solucion` | `string \| null` | Opcional | `trim`, máximo 5000 caracteres |
| `resultado` | `string \| null` | Opcional | `trim`, máximo 5000 caracteres |
| `retos_tecnicos` | `string \| null` | Opcional | `trim`, máximo 5000 caracteres |
| `repo_url` | `string \| null` | Opcional | URL `http://` o `https://`, máximo 2048 caracteres |
| `demo_url` | `string \| null` | Opcional | URL `http://` o `https://`, máximo 2048 caracteres |
| `gif_demo_url` | `string \| null` | Opcional | URL `http://` o `https://`, máximo 2048 caracteres |
| `tiempo_desarrollo` | `string \| null` | Opcional | `trim`, máximo 100 caracteres |
| `tipo_equipo` | `string` | Opcional | `solo` (default en BD) o `equipo` |
| `destacado` | `boolean` | Opcional | `true` o `false` (default `false` en BD) |
| `estado` | `string` | Opcional | `borrador` (default en BD) o `publicado` |
| `orden` | `integer` | Opcional | Entero entre `0` y `9999` |
| `og_image_url` | `string \| null` | Opcional | URL `http://` o `https://`, máximo 2048 caracteres |
| `meta_title` | `string \| null` | Opcional | `trim`, máximo 160 caracteres |
| `meta_description` | `string \| null` | Opcional | `trim`, máximo 320 caracteres |
| `fecha_inicio` | `string \| null` | Opcional | Formato `YYYY-MM-DD` |
| `fecha_fin` | `string \| null` | Opcional | Formato `YYYY-MM-DD`; si ambas existen, `fecha_fin >= fecha_inicio` |
| `tecnologia_ids` | `string[]` | Opcional | Arreglo de UUIDs válidos, máximo 50 elementos |

### Respuesta exitosa (`201 Created`)
Devuelve el proyecto creado con `imagenes` y `tecnologias` normalizadas.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | JSON malformado, validación Zod fallida, `fecha_fin < fecha_inicio` o tecnología inexistente |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `409` | Ya existe un proyecto con ese `slug` (`23505`) |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `PUT /api/proyecto/:id`

Actualiza parcialmente un proyecto existente y/o reemplaza sus `tecnologia_ids`.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Body (`application/json`)
Mismos campos que `POST /api/proyecto`, todos opcionales (mínimo 1 campo). Valida coherencia de fechas incluso si se envía solo `fecha_inicio` o solo `fecha_fin`.

### Respuesta exitosa (`200 OK`)
Devuelve el proyecto actualizado con `imagenes` y `tecnologias` normalizadas.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | UUID inválido, body vacío, validación Zod fallida, fechas invertidas o tecnología inexistente |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `404` | Proyecto no encontrado |
| `409` | El nuevo `slug` ya pertenece a otro proyecto |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `DELETE /api/proyecto/:id`

Elimina un proyecto existente (limpia en cascada sus imágenes y relaciones de tecnologías).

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
| `404` | Proyecto no encontrado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## Sub-recurso de imágenes (`/api/proyecto/:id/imagenes`)

### `POST /api/proyecto/:id/imagenes`
Agrega una imagen por URL a un proyecto existente.
- **Acceso:** Admin
- **Parámetros:** `id` (UUID del proyecto)
- **Body:**
  - `url` (`string`, requerido): URL `http://` o `https://`, máximo 2048 caracteres
  - `caption` (`string | null`, opcional): `trim`, máximo 300 caracteres
  - `orden` (`integer`, opcional): entero `0` a `9999`
- **Respuesta (`201 Created`):** `{ id, proyecto_id, url, caption, orden }`
- **Errores:** `400`, `401`, `403`, `404` (proyecto no encontrado), `413`, `429`, `500`

### `PUT /api/proyecto/:id/imagenes/:imagenId`
Actualiza una imagen verificando que pertenezca al proyecto `:id`.
- **Acceso:** Admin
- **Parámetros:** `id` (UUID proyecto), `imagenId` (UUID imagen)
- **Body:** `url`, `caption`, `orden` (opcionales, mínimo 1 campo)
- **Respuesta (`200 OK`):** `{ id, proyecto_id, url, caption, orden }`
- **Errores:** `400`, `401`, `403`, `404` (imagen no encontrada para ese proyecto), `413`, `429`, `500`

### `DELETE /api/proyecto/:id/imagenes/:imagenId`
Elimina una imagen verificando que pertenezca al proyecto `:id`.
- **Acceso:** Admin
- **Parámetros:** `id` (UUID proyecto), `imagenId` (UUID imagen)
- **Respuesta (`204 No Content`):** Sin cuerpo
- **Errores:** `400`, `401`, `403`, `404` (imagen no encontrada para ese proyecto), `429`, `500`
