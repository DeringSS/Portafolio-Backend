# Mensajes de Contacto (`/api/mensaje`)

Gestiona el formulario de contacto público y la bandeja de mensajes del administrador.

---

## `POST /api/mensaje`

Registra un nuevo mensaje de contacto usando el cliente anónimo de Supabase sin encadenar `.select()` (la tabla `mensaje_contacto` no permite `SELECT` a usuarios anónimos por RLS).

- **Acceso:** Público
- **Rate limit:** `contactLimiter` (máximo 5 peticiones por hora por IP)
- **Protecciones:** Bloqueo de caracteres HTML (`<` y `>`) y campo honeypot (`website`).

### Body (`application/json`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `nombre` | `string` | Sí | `trim`, 2 a 100 caracteres, sin `<` ni `>` |
| `email` | `string` | Sí | `trim`, email válido, máximo 254 caracteres |
| `mensaje` | `string` | Sí | `trim`, 10 a 2000 caracteres, sin `<` ni `>` |
| `website` | `string` | Opcional | **Honeypot:** campo oculto en el frontend; si llega con texto, responde `201` sin guardar en BD |

#### Ejemplo de request
```json
{
  "nombre": "María Demo",
  "email": "maria@ejemplo.com",
  "mensaje": "Hola, me interesa cotizar una auditoría de seguridad para una API."
}
```

### Respuesta exitosa (`201 Created`)

Respuesta genérica sin devolver la fila almacenada:

```json
{
  "message": "Mensaje enviado correctamente"
}
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | JSON malformado, longitudes inválidas, email inválido o contenido con `<` / `>` |
| `403` | Origen bloqueado por CORS o rechazo de política RLS |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Se superó el límite de 5 envíos por hora (`contactLimiter`) o límite general |
| `500` | Error interno del servidor |

---

## `GET /api/mensaje`

Lista los mensajes recibidos ordenados del más reciente al más antiguo (`fecha_envio` descendente).

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Query params

| Parámetro | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `leido` | `string` | Opcional | `"true"` o `"false"` |

### Respuesta exitosa (`200 OK`)

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440060",
    "nombre": "María Demo",
    "email": "maria@ejemplo.com",
    "mensaje": "Hola, me interesa cotizar una auditoría de seguridad para una API.",
    "leido": false,
    "respondido": false,
    "fecha_envio": "2026-12-02T13:00:00.000Z"
  }
]
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | Parámetro `leido` inválido (solo acepta `"true"` o `"false"`) |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `GET /api/mensaje/:id`

Obtiene el detalle de un mensaje por UUID.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Respuesta exitosa (`200 OK`)
Devuelve el objeto del mensaje.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | `id` no es un UUID válido |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `404` | Mensaje no encontrado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `PATCH /api/mensaje/:id`

Actualiza el estado de seguimiento de un mensaje (`leido` y/o `respondido`).

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Parámetros de ruta
- `id`: UUID válido (requerido).

### Body (`application/json`)

Debe enviarse **al menos uno** de los dos campos:

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `leido` | `boolean` | Opcional | Booleano (`true` / `false`) |
| `respondido` | `boolean` | Opcional | Booleano (`true` / `false`) |

#### Ejemplo de request
```json
{
  "leido": true,
  "respondido": false
}
```

### Respuesta exitosa (`200 OK`)
Devuelve el mensaje actualizado.

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | UUID inválido, body vacío o tipos no booleanos |
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `404` | Mensaje no encontrado |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |

---

## `DELETE /api/mensaje/:id`

Elimina un mensaje existente.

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
| `404` | Mensaje no encontrado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |
