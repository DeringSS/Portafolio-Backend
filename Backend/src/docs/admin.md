# Resumen Admin (`/api/admin`)

Proporciona métricas rápidas para el dashboard del panel administrativo.

---

## `GET /api/admin/resumen`

Devuelve conteos agregados usando `req.supabase` (respetando RLS).

- **Acceso:** Admin (`Authorization: Bearer <access_token>`)
- **Parámetros / Query / Body:** Ninguno

### Respuesta exitosa (`200 OK`)

```json
{
  "proyectos_publicados": 3,
  "proyectos_borrador": 1,
  "mensajes_no_leidos": 2,
  "mensajes_total": 5,
  "total_tecnologias": 7,
  "total_habilidades": 6,
  "total_experiencias": 2,
  "total_educacion": 2,
  "tiene_cv_activo": true
}
```

### Códigos de error posibles

| Código | Significado |
|---|---|
| `401` | Token ausente, inválido o expirado |
| `403` | Sin rol `admin` o CORS bloqueado |
| `429` | Límite general excedido |
| `500` | Error interno del servidor |
