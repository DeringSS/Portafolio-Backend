-- Migración 1 (Bloque A): Endurecimiento de políticas RLS y verificación de rol admin
-- IMPORTANTE: Antes de aplicar, confirmar que tu usuario existe en public.usuarios con rol = 'admin'.

-- 1. Función helper para verificar rol admin en public.usuarios
CREATE OR REPLACE FUNCTION public.es_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.usuarios
    WHERE id = auth.uid()
      AND rol = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.es_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.es_admin() TO authenticated;

-- 2. Endurecer public.usuarios (prevenir escalada de privilegios sobre columna rol)
DROP POLICY IF EXISTS "usuario puede actualizar su propio perfil" ON public.usuarios;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.usuarios FROM anon, authenticated;

DROP POLICY IF EXISTS "usuario puede ver su propio perfil" ON public.usuarios;
CREATE POLICY "usuario puede ver su propio perfil"
  ON public.usuarios FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- 3. Políticas de escritura faltantes (solo admin)
DROP POLICY IF EXISTS "admin puede insertar perfil" ON public.perfil;
DROP POLICY IF EXISTS "admin puede actualizar perfil" ON public.perfil;
DROP POLICY IF EXISTS "admin puede todo en perfil" ON public.perfil;
CREATE POLICY "admin puede todo en perfil"
  ON public.perfil FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS "admin puede todo en experiencia" ON public.experiencia;
CREATE POLICY "admin puede todo en experiencia"
  ON public.experiencia FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS "admin puede todo en habilidad" ON public.habilidad;
CREATE POLICY "admin puede todo en habilidad"
  ON public.habilidad FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS "admin puede todo en educacion_certificacion" ON public.educacion_certificacion;
CREATE POLICY "admin puede todo en educacion_certificacion"
  ON public.educacion_certificacion FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

-- 4. Reemplazar políticas admin existentes (nombres exactos de 20260730000000_initial_schema.sql)
DROP POLICY IF EXISTS "admin puede todo en tecnologia" ON public.tecnologia;
CREATE POLICY "admin puede todo en tecnologia"
  ON public.tecnologia FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS "admin puede todo en proyectos" ON public.proyecto;
CREATE POLICY "admin puede todo en proyectos"
  ON public.proyecto FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS "admin puede todo en proyecto_imagen" ON public.proyecto_imagen;
CREATE POLICY "admin puede todo en proyecto_imagen"
  ON public.proyecto_imagen FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS "admin puede todo en proyecto_tecnologia" ON public.proyecto_tecnologia;
CREATE POLICY "admin puede todo en proyecto_tecnologia"
  ON public.proyecto_tecnologia FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS "admin puede todo en experiencia_tecnologia" ON public.experiencia_tecnologia;
CREATE POLICY "admin puede todo en experiencia_tecnologia"
  ON public.experiencia_tecnologia FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

-- 5. Endurecer mensaje_contacto (INSERT público solo con flags en false; gestión solo admin)
DROP POLICY IF EXISTS "publico puede insertar mensajes de contacto" ON public.mensaje_contacto;
CREATE POLICY "publico puede insertar mensajes de contacto"
  ON public.mensaje_contacto FOR INSERT TO anon, authenticated
  WITH CHECK (leido = false AND respondido = false);

DROP POLICY IF EXISTS "admin puede todo en mensajes" ON public.mensaje_contacto;
CREATE POLICY "admin puede todo en mensajes"
  ON public.mensaje_contacto FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());
