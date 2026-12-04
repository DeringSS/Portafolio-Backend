# Autenticación (`/api/auth`)

Gestiona el inicio de sesión del panel administrativo contra Supabase Auth y valida el rol `admin` en `public.usuarios`.

---

## `POST /api/auth/login`

Autentica al administrador con correo y contraseña, y devuelve los datos básicos del usuario junto con los tokens de sesión.

- **Acceso:** Público
- **Rate limit:** `loginLimiter` (máximo 5 intentos fallidos cada 15 minutos por IP)

### Parámetros y Query
Ninguno.

### Body (`application/json`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `email` | `string` | Sí | Se recorta (`trim`); formato de correo válido |
| `password` | `string` | Sí | Mínimo 1 carácter, máximo 128 caracteres |

#### Ejemplo de request
```json
{
  "email": "admin@ejemplo.com",
  "password": "MiPasswordSegura123!"
}
```

### Respuesta exitosa (`200 OK`)

```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "admin@ejemplo.com",
    "nombre": "Alex Demo",
    "rol": "admin"
  },
  "session": {
    "access_token": "eyJhbGciOi...",
    "refresh_token": "v1.MR...",
    "expires_in": 3600,
    "expires_at": 1796240000,
    "token_type": "bearer"
  }
}
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | JSON malformado o `email`/`password` inválidos |
| `401` | Credenciales inválidas |
| `403` | Usuario autenticado en Auth pero sin registro `rol = "admin"` en `public.usuarios`, o CORS bloqueado |
| `413` | Cuerpo mayor a `50 KB` |
| `429` | Más de 5 intentos fallidos en 15 minutos (`loginLimiter`) |
| `500` | Error interno del servidor |

---

## `GET /api/auth/me`

Valida el JWT actual contra Supabase Auth y confirma que el usuario pertenece a `public.usuarios` con `rol = "admin"`. Útil para rehidratar el estado del panel `/admin`.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)

### Respuesta exitosa (`200 OK`)

```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "admin@ejemplo.com",
    "nombre": "Alex Demo",
    "rol": "admin"
  }
}
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `401` | Token no proporcionado, inválido o expirado |
| `403` | Usuario autenticado sin rol `admin` o CORS bloqueado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |
