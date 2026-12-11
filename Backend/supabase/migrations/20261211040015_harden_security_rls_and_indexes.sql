-- ============================================================================
-- Hardening de seguridad, RLS y rendimiento (Portfolio DB)
-- ============================================================================

-- 1. Crear esquema privado no expuesto y mover helper es_admin()
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.es_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.usuarios
    WHERE id = (SELECT auth.uid())
      AND rol = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION private.es_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.es_admin() FROM anon;
GRANT EXECUTE ON FUNCTION private.es_admin() TO authenticated, service_role;

-- 2. Fijar search_path en public.actualizar_updated_at() y acotar permisos EXECUTE
ALTER FUNCTION public.actualizar_updated_at() SET search_path = '';
REVOKE ALL ON FUNCTION public.actualizar_updated_at() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.actualizar_updated_at() FROM anon;
GRANT EXECUTE ON FUNCTION public.actualizar_updated_at() TO authenticated, service_role;

-- 3. Restringir privilegios de anon al mínimo necesario en public
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;

GRANT SELECT ON TABLE
  public.perfil,
  public.perfil_traduccion,
  public.tecnologia,
  public.proyecto,
  public.proyecto_traduccion,
  public.proyecto_imagen,
  public.proyecto_tecnologia,
  public.experiencia,
  public.experiencia_traduccion,
  public.experiencia_tecnologia,
  public.habilidad,
  public.habilidad_traduccion,
  public.educacion_certificacion,
  public.educacion_traduccion,
  public.cv
TO anon;

GRANT INSERT ON TABLE
  public.mensaje_contacto,
  public.vista_analytics
TO anon;

-- 4. Endurecer restricciones CHECK en mensaje_contacto y vista_analytics
ALTER TABLE public.mensaje_contacto
  DROP CONSTRAINT IF EXISTS mensaje_contacto_nombre_check,
  DROP CONSTRAINT IF EXISTS mensaje_contacto_email_check,
  DROP CONSTRAINT IF EXISTS mensaje_contacto_mensaje_check;

ALTER TABLE public.mensaje_contacto
  ADD CONSTRAINT mensaje_contacto_nombre_check
    CHECK (char_length(btrim(nombre)) BETWEEN 2 AND 100),
  ADD CONSTRAINT mensaje_contacto_email_check
    CHECK (char_length(btrim(email)) BETWEEN 5 AND 254 AND position('@' IN btrim(email)) > 1),
  ADD CONSTRAINT mensaje_contacto_mensaje_check
    CHECK (char_length(btrim(mensaje)) BETWEEN 10 AND 2000);

ALTER TABLE public.vista_analytics
  DROP CONSTRAINT IF EXISTS vista_analytics_session_id_check,
  DROP CONSTRAINT IF EXISTS vista_analytics_origen_trafico_check,
  DROP CONSTRAINT IF EXISTS vista_analytics_pais_check;

ALTER TABLE public.vista_analytics
  ADD CONSTRAINT vista_analytics_session_id_check
    CHECK (session_id IS NULL OR char_length(session_id) <= 128),
  ADD CONSTRAINT vista_analytics_origen_trafico_check
    CHECK (origen_trafico IS NULL OR char_length(origen_trafico) <= 128),
  ADD CONSTRAINT vista_analytics_pais_check
    CHECK (pais IS NULL OR char_length(pais) <= 64);

-- 5. Corregir aviso 0003_auth_rls_initplan en public.usuarios
DROP POLICY IF EXISTS "usuario puede ver su propio perfil" ON public.usuarios;
CREATE POLICY "usuario puede ver su propio perfil"
  ON public.usuarios FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = id);

-- 6. Reemplazar políticas en tablas de lectura 100% pública (eliminar solapamiento 0006)
-- perfil
DROP POLICY IF EXISTS "publico puede leer perfil" ON public.perfil;
DROP POLICY IF EXISTS "admin puede todo en perfil" ON public.perfil;
CREATE POLICY "publico puede leer perfil"
  ON public.perfil FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar perfil"
  ON public.perfil FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar perfil"
  ON public.perfil FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar perfil"
  ON public.perfil FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- perfil_traduccion
DROP POLICY IF EXISTS "publico puede leer perfil_traduccion" ON public.perfil_traduccion;
DROP POLICY IF EXISTS "admin puede todo en perfil_traduccion" ON public.perfil_traduccion;
CREATE POLICY "publico puede leer perfil_traduccion"
  ON public.perfil_traduccion FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar perfil_traduccion"
  ON public.perfil_traduccion FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar perfil_traduccion"
  ON public.perfil_traduccion FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar perfil_traduccion"
  ON public.perfil_traduccion FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- tecnologia
DROP POLICY IF EXISTS "publico puede leer tecnologias" ON public.tecnologia;
DROP POLICY IF EXISTS "admin puede todo en tecnologia" ON public.tecnologia;
CREATE POLICY "publico puede leer tecnologias"
  ON public.tecnologia FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar tecnologia"
  ON public.tecnologia FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar tecnologia"
  ON public.tecnologia FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar tecnologia"
  ON public.tecnologia FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- experiencia
DROP POLICY IF EXISTS "publico puede leer experiencia" ON public.experiencia;
DROP POLICY IF EXISTS "admin puede todo en experiencia" ON public.experiencia;
CREATE POLICY "publico puede leer experiencia"
  ON public.experiencia FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar experiencia"
  ON public.experiencia FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar experiencia"
  ON public.experiencia FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar experiencia"
  ON public.experiencia FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- experiencia_traduccion
DROP POLICY IF EXISTS "publico puede leer experiencia_traduccion" ON public.experiencia_traduccion;
DROP POLICY IF EXISTS "admin puede todo en experiencia_traduccion" ON public.experiencia_traduccion;
CREATE POLICY "publico puede leer experiencia_traduccion"
  ON public.experiencia_traduccion FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar experiencia_traduccion"
  ON public.experiencia_traduccion FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar experiencia_traduccion"
  ON public.experiencia_traduccion FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar experiencia_traduccion"
  ON public.experiencia_traduccion FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- experiencia_tecnologia
DROP POLICY IF EXISTS "publico puede leer experiencia_tecnologia" ON public.experiencia_tecnologia;
DROP POLICY IF EXISTS "admin puede todo en experiencia_tecnologia" ON public.experiencia_tecnologia;
CREATE POLICY "publico puede leer experiencia_tecnologia"
  ON public.experiencia_tecnologia FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar experiencia_tecnologia"
  ON public.experiencia_tecnologia FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar experiencia_tecnologia"
  ON public.experiencia_tecnologia FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar experiencia_tecnologia"
  ON public.experiencia_tecnologia FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- habilidad
DROP POLICY IF EXISTS "publico puede leer habilidades" ON public.habilidad;
DROP POLICY IF EXISTS "admin puede todo en habilidad" ON public.habilidad;
CREATE POLICY "publico puede leer habilidades"
  ON public.habilidad FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar habilidad"
  ON public.habilidad FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar habilidad"
  ON public.habilidad FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar habilidad"
  ON public.habilidad FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- habilidad_traduccion
DROP POLICY IF EXISTS "publico puede leer habilidad_traduccion" ON public.habilidad_traduccion;
DROP POLICY IF EXISTS "admin puede todo en habilidad_traduccion" ON public.habilidad_traduccion;
CREATE POLICY "publico puede leer habilidad_traduccion"
  ON public.habilidad_traduccion FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar habilidad_traduccion"
  ON public.habilidad_traduccion FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar habilidad_traduccion"
  ON public.habilidad_traduccion FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar habilidad_traduccion"
  ON public.habilidad_traduccion FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- educacion_certificacion
DROP POLICY IF EXISTS "publico puede leer educacion" ON public.educacion_certificacion;
DROP POLICY IF EXISTS "admin puede todo en educacion_certificacion" ON public.educacion_certificacion;
CREATE POLICY "publico puede leer educacion"
  ON public.educacion_certificacion FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar educacion_certificacion"
  ON public.educacion_certificacion FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar educacion_certificacion"
  ON public.educacion_certificacion FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar educacion_certificacion"
  ON public.educacion_certificacion FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- educacion_traduccion
DROP POLICY IF EXISTS "publico puede leer educacion_traduccion" ON public.educacion_traduccion;
DROP POLICY IF EXISTS "admin puede todo en educacion_traduccion" ON public.educacion_traduccion;
CREATE POLICY "publico puede leer educacion_traduccion"
  ON public.educacion_traduccion FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin puede insertar educacion_traduccion"
  ON public.educacion_traduccion FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar educacion_traduccion"
  ON public.educacion_traduccion FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar educacion_traduccion"
  ON public.educacion_traduccion FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- 7. Tablas con lectura pública filtrada y acceso completo para admin (sin solapamiento 0006)
-- cv
DROP POLICY IF EXISTS "publico puede leer cv activo" ON public.cv;
DROP POLICY IF EXISTS "admin puede todo en cv" ON public.cv;
CREATE POLICY "anon puede leer cv activo"
  ON public.cv FOR SELECT TO anon
  USING (activo = true);
CREATE POLICY "autenticado puede leer cv activo o admin todos"
  ON public.cv FOR SELECT TO authenticated
  USING (activo = true OR (SELECT private.es_admin()));
CREATE POLICY "admin puede insertar cv"
  ON public.cv FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar cv"
  ON public.cv FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar cv"
  ON public.cv FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- proyecto
DROP POLICY IF EXISTS "publico puede leer proyectos publicados" ON public.proyecto;
DROP POLICY IF EXISTS "admin puede todo en proyectos" ON public.proyecto;
CREATE POLICY "anon puede leer proyectos publicados"
  ON public.proyecto FOR SELECT TO anon
  USING (estado = 'publicado'::public.estado_enum);
CREATE POLICY "autenticado puede leer proyectos publicados o admin todos"
  ON public.proyecto FOR SELECT TO authenticated
  USING (estado = 'publicado'::public.estado_enum OR (SELECT private.es_admin()));
CREATE POLICY "admin puede insertar proyecto"
  ON public.proyecto FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar proyecto"
  ON public.proyecto FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar proyecto"
  ON public.proyecto FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- proyecto_imagen
DROP POLICY IF EXISTS "publico puede leer imagenes de proyectos publicados" ON public.proyecto_imagen;
DROP POLICY IF EXISTS "admin puede todo en proyecto_imagen" ON public.proyecto_imagen;
CREATE POLICY "anon puede leer imagenes de proyectos publicados"
  ON public.proyecto_imagen FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.proyecto p
      WHERE p.id = proyecto_imagen.proyecto_id
        AND p.estado = 'publicado'::public.estado_enum
    )
  );
CREATE POLICY "autenticado puede leer imagenes de proyectos publicados o admin todas"
  ON public.proyecto_imagen FOR SELECT TO authenticated
  USING (
    (SELECT private.es_admin())
    OR EXISTS (
      SELECT 1 FROM public.proyecto p
      WHERE p.id = proyecto_imagen.proyecto_id
        AND p.estado = 'publicado'::public.estado_enum
    )
  );
CREATE POLICY "admin puede insertar proyecto_imagen"
  ON public.proyecto_imagen FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar proyecto_imagen"
  ON public.proyecto_imagen FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar proyecto_imagen"
  ON public.proyecto_imagen FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- proyecto_tecnologia
DROP POLICY IF EXISTS "publico puede leer proyecto_tecnologia de proyectos publicados" ON public.proyecto_tecnologia;
DROP POLICY IF EXISTS "admin puede todo en proyecto_tecnologia" ON public.proyecto_tecnologia;
CREATE POLICY "anon puede leer proyecto_tecnologia de proyectos publicados"
  ON public.proyecto_tecnologia FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.proyecto p
      WHERE p.id = proyecto_tecnologia.proyecto_id
        AND p.estado = 'publicado'::public.estado_enum
    )
  );
CREATE POLICY "autenticado puede leer proyecto_tecnologia publicados o admin todos"
  ON public.proyecto_tecnologia FOR SELECT TO authenticated
  USING (
    (SELECT private.es_admin())
    OR EXISTS (
      SELECT 1 FROM public.proyecto p
      WHERE p.id = proyecto_tecnologia.proyecto_id
        AND p.estado = 'publicado'::public.estado_enum
    )
  );
CREATE POLICY "admin puede insertar proyecto_tecnologia"
  ON public.proyecto_tecnologia FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar proyecto_tecnologia"
  ON public.proyecto_tecnologia FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar proyecto_tecnologia"
  ON public.proyecto_tecnologia FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- proyecto_traduccion
DROP POLICY IF EXISTS "publico puede leer traducciones de proyectos publicados" ON public.proyecto_traduccion;
DROP POLICY IF EXISTS "admin puede todo en proyecto_traduccion" ON public.proyecto_traduccion;
CREATE POLICY "anon puede leer traducciones de proyectos publicados"
  ON public.proyecto_traduccion FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.proyecto p
      WHERE p.id = proyecto_traduccion.proyecto_id
        AND p.estado = 'publicado'::public.estado_enum
    )
  );
CREATE POLICY "autenticado puede leer traducciones publicadas o admin todas"
  ON public.proyecto_traduccion FOR SELECT TO authenticated
  USING (
    (SELECT private.es_admin())
    OR EXISTS (
      SELECT 1 FROM public.proyecto p
      WHERE p.id = proyecto_traduccion.proyecto_id
        AND p.estado = 'publicado'::public.estado_enum
    )
  );
CREATE POLICY "admin puede insertar proyecto_traduccion"
  ON public.proyecto_traduccion FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar proyecto_traduccion"
  ON public.proyecto_traduccion FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar proyecto_traduccion"
  ON public.proyecto_traduccion FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- 8. Tablas de ingesta pública: mensaje_contacto y vista_analytics
-- mensaje_contacto
DROP POLICY IF EXISTS "publico puede insertar mensajes de contacto" ON public.mensaje_contacto;
DROP POLICY IF EXISTS "admin puede todo en mensajes" ON public.mensaje_contacto;
CREATE POLICY "anon puede insertar mensajes de contacto"
  ON public.mensaje_contacto FOR INSERT TO anon
  WITH CHECK (leido = false AND respondido = false);
CREATE POLICY "autenticado puede insertar mensajes de contacto"
  ON public.mensaje_contacto FOR INSERT TO authenticated
  WITH CHECK ((leido = false AND respondido = false) OR (SELECT private.es_admin()));
CREATE POLICY "admin puede leer mensajes"
  ON public.mensaje_contacto FOR SELECT TO authenticated
  USING ((SELECT private.es_admin()));
CREATE POLICY "admin puede actualizar mensajes"
  ON public.mensaje_contacto FOR UPDATE TO authenticated
  USING ((SELECT private.es_admin()))
  WITH CHECK ((SELECT private.es_admin()));
CREATE POLICY "admin puede eliminar mensajes"
  ON public.mensaje_contacto FOR DELETE TO authenticated
  USING ((SELECT private.es_admin()));

-- vista_analytics (solo permite registrar vistas de proyectos publicados)
DROP POLICY IF EXISTS "publico puede insertar vistas" ON public.vista_analytics;
DROP POLICY IF EXISTS "admin puede leer analytics" ON public.vista_analytics;
CREATE POLICY "publico puede insertar vistas de proyectos publicados"
  ON public.vista_analytics FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.proyecto p
      WHERE p.id = vista_analytics.proyecto_id
        AND p.estado = 'publicado'::public.estado_enum
    )
  );
CREATE POLICY "admin puede leer analytics"
  ON public.vista_analytics FOR SELECT TO authenticated
  USING ((SELECT private.es_admin()));

-- 9. Actualizar políticas de storage.objects para usar private.es_admin()
DROP POLICY IF EXISTS "admin puede subir archivos del portafolio" ON storage.objects;
CREATE POLICY "admin puede subir archivos del portafolio"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('portfolio-images', 'portfolio-cv')
    AND (SELECT private.es_admin())
  );

DROP POLICY IF EXISTS "admin puede actualizar archivos del portafolio" ON storage.objects;
CREATE POLICY "admin puede actualizar archivos del portafolio"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('portfolio-images', 'portfolio-cv')
    AND (SELECT private.es_admin())
  )
  WITH CHECK (
    bucket_id IN ('portfolio-images', 'portfolio-cv')
    AND (SELECT private.es_admin())
  );

DROP POLICY IF EXISTS "admin puede eliminar archivos del portafolio" ON storage.objects;
CREATE POLICY "admin puede eliminar archivos del portafolio"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id IN ('portfolio-images', 'portfolio-cv')
    AND (SELECT private.es_admin())
  );

-- 10. Eliminar la función antigua public.es_admin() (ya sin dependencias)
DROP FUNCTION IF EXISTS public.es_admin();

-- 11. Crear los 3 índices de FK faltantes y eliminar los 3 índices duplicados
CREATE INDEX IF NOT EXISTS idx_experiencia_tecnologia_tecnologia_id
  ON public.experiencia_tecnologia (tecnologia_id);

CREATE INDEX IF NOT EXISTS idx_proyecto_tecnologia_tecnologia_id
  ON public.proyecto_tecnologia (tecnologia_id);

CREATE INDEX IF NOT EXISTS idx_proyecto_imagen_proyecto_id
  ON public.proyecto_imagen (proyecto_id);

DROP INDEX IF EXISTS public.idx_proyecto_slug;
DROP INDEX IF EXISTS public.idx_proyecto_traduccion_idioma;
DROP INDEX IF EXISTS public.idx_experiencia_traduccion_idioma;
