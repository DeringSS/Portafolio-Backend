-- ============================================================================
-- Script de verificación manual (PRE y POST aplicación de migraciones)
-- NO forma parte de supabase/migrations; ejecutarlo manualmente en SQL Editor.
-- ============================================================================

-- 1. PRE-APLICACIÓN: Confirmar que tu usuario admin existe en public.usuarios,
--    tiene rol = 'admin' y su id coincide con auth.users.id.
SELECT
  au.id AS auth_user_id,
  au.email,
  u.id AS usuario_id,
  u.nombre,
  u.rol
FROM auth.users au
LEFT JOIN public.usuarios u ON u.id = au.id;

-- 2. POST-APLICACIÓN (Inventario): Revisar todas las políticas activas
--    de las 12 tablas en alcance (incluyendo cv).
SELECT
  tablename,
  policyname,
  cmd,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'usuarios',
    'perfil',
    'tecnologia',
    'proyecto',
    'proyecto_imagen',
    'proyecto_tecnologia',
    'experiencia',
    'experiencia_tecnologia',
    'habilidad',
    'educacion_certificacion',
    'mensaje_contacto',
    'cv'
  )
ORDER BY tablename, policyname;

-- 3. POST-APLICACIÓN (Auditoría de residuos): DEBE DEVOLVER 0 FILAS.
--    Verifica que no quede ninguna política antigua con auth.role() = 'authenticated'
--    ni ninguna política UPDATE activa sobre public.usuarios.
SELECT
  tablename,
  policyname,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'usuarios',
    'perfil',
    'tecnologia',
    'proyecto',
    'proyecto_imagen',
    'proyecto_tecnologia',
    'experiencia',
    'experiencia_tecnologia',
    'habilidad',
    'educacion_certificacion',
    'mensaje_contacto',
    'cv'
  )
  AND (
    coalesce(qual, '') ILIKE '%auth.role()%'
    OR coalesce(with_check, '') ILIKE '%auth.role()%'
    OR coalesce(qual, '') ILIKE '%''authenticated''%'
    OR coalesce(with_check, '') ILIKE '%''authenticated''%'
    OR (tablename = 'usuarios' AND cmd IN ('UPDATE', 'ALL'))
  );

-- 4. POST-APLICACIÓN (Esquema Fase 1): Confirmar 'ciberseguridad' en ambos enums
--    y columnas meta_title / meta_description en public.proyecto.
SELECT
  t.typname AS enum_name,
  e.enumlabel AS valor
FROM pg_type t
JOIN pg_enum e ON e.enumtypid = t.oid
WHERE t.typname IN ('categoria_habilidad', 'categoria_tecnologia')
ORDER BY t.typname, e.enumsortorder;

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'proyecto'
  AND column_name IN ('meta_title', 'meta_description');

-- 5. POST-APLICACIÓN (Storage): Verificar buckets y políticas en storage.objects.
SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id IN ('portfolio-images', 'portfolio-cv')
ORDER BY id;

SELECT policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND (
    coalesce(qual, '') ILIKE '%portfolio-%'
    OR coalesce(with_check, '') ILIKE '%portfolio-%'
  )
ORDER BY cmd, policyname;
