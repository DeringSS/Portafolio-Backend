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
--    de las 11 tablas en alcance.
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
    'mensaje_contacto'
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
    'mensaje_contacto'
  )
  AND (
    coalesce(qual, '') ILIKE '%auth.role()%'
    OR coalesce(with_check, '') ILIKE '%auth.role()%'
    OR coalesce(qual, '') ILIKE '%''authenticated''%'
    OR coalesce(with_check, '') ILIKE '%''authenticated''%'
    OR (tablename = 'usuarios' AND cmd IN ('UPDATE', 'ALL'))
  );
