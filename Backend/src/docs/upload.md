# Subida de Archivos a Storage (`/api/upload`)

Sube imágenes y PDFs directamente a Supabase Storage usando `req.supabase` (el usuario debe ser `admin` según RLS en `storage.objects`). Valida tanto el MIME declarado como la cabecera binaria real (**magic bytes**) antes de subir.

---

## `POST /api/upload/imagen`

Sube una imagen al bucket `portfolio-images`.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)
- **Content-Type:** `multipart/form-data`

### Campos del formulario (`multipart/form-data`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `file` | `File` | Sí | Máximo `5 MB`. Formatos permitidos (MIME + magic bytes): `image/jpeg`, `image/png`, `image/webp`, `image/gif`. No se permite SVG. |
| `carpeta` | `string` | Opcional | Carpeta destino dentro del bucket: `perfil`, `proyecto`, `tecnologia`, `educacion`, `habilidad` o `general` (default `general`). También puede enviarse por query `?carpeta=...`. |

### Respuesta exitosa (`201 Created`)

```json
{
  "url": "https://tu-proyecto.supabase.co/storage/v1/object/public/portfolio-images/proyecto/uuid.png",
  "path": "proyecto/uuid.png",
  "bucket": "portfolio-images",
  "content_type": "image/png",
  "size": 124580
}
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | Falta archivo `file`, carpeta inválida, formato no permitido o magic bytes no coinciden |
| `401` | Token ausente, inválido o expirado |
| `403` | Sin rol `admin`, RLS de Storage denegado o CORS bloqueado |
| `413` | Imagen mayor a `5 MB` |
| `429` | Límite general excedido |
| `500` | Error interno al subir a Storage |

---

## `POST /api/upload/cv`

Sube un documento PDF al bucket `portfolio-cv`.

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)
- **Content-Type:** `multipart/form-data`

### Campos del formulario (`multipart/form-data`)

| Campo | Tipo | Requerido | Reglas de validación |
|---|---|---|---|
| `file` | `File` | Sí | Máximo `10 MB`. Solo `application/pdf` con cabecera binaria `%PDF-`. |

### Respuesta exitosa (`201 Created`)

```json
{
  "url": "https://tu-proyecto.supabase.co/storage/v1/object/public/portfolio-cv/cv/uuid.pdf",
  "path": "cv/uuid.pdf",
  "bucket": "portfolio-cv",
  "content_type": "application/pdf",
  "size": 245120
}
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `400` | Falta archivo `file`, MIME distinto de `application/pdf` o magic bytes no corresponden a PDF |
| `401` | Token ausente, inválido o expirado |
| `403` | Sin rol `admin`, RLS de Storage denegado o CORS bloqueado |
| `413` | PDF mayor a `10 MB` |
| `429` | Límite general excedido |
| `500` | Error interno al subir a Storage |
