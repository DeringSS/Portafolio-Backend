-- Fase 1 (Migración 2): Políticas RLS para public.cv y buckets/políticas de Supabase Storage

-- 1. RLS y unicidad de CV activo en public.cv
ALTER TABLE public.cv ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.cv FROM anon;

DROP POLICY IF EXISTS "publico puede leer cv activo" ON public.cv;
CREATE POLICY "publico puede leer cv activo"
  ON public.cv FOR SELECT TO anon, authenticated
  USING (activo = true);

DROP POLICY IF EXISTS "admin puede todo en cv" ON public.cv;
CREATE POLICY "admin puede todo en cv"
  ON public.cv FOR ALL TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

CREATE UNIQUE INDEX IF NOT EXISTS idx_cv_unico_activo
  ON public.cv (activo)
  WHERE (activo = true);

-- 2. Buckets de Supabase Storage (lectura pública, escritura restringida a admin vía RLS)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'portfolio-images',
    'portfolio-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  ),
  (
    'portfolio-cv',
    'portfolio-cv',
    true,
    10485760,
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 3. Políticas RLS en storage.objects (SELECT público; INSERT/UPDATE/DELETE solo admin)
DROP POLICY IF EXISTS "publico puede leer archivos del portafolio" ON storage.objects;
CREATE POLICY "publico puede leer archivos del portafolio"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id IN ('portfolio-images', 'portfolio-cv'));

DROP POLICY IF EXISTS "admin puede subir archivos del portafolio" ON storage.objects;
CREATE POLICY "admin puede subir archivos del portafolio"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('portfolio-images', 'portfolio-cv')
    AND public.es_admin()
  );

DROP POLICY IF EXISTS "admin puede actualizar archivos del portafolio" ON storage.objects;
CREATE POLICY "admin puede actualizar archivos del portafolio"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('portfolio-images', 'portfolio-cv')
    AND public.es_admin()
  )
  WITH CHECK (
    bucket_id IN ('portfolio-images', 'portfolio-cv')
    AND public.es_admin()
  );

DROP POLICY IF EXISTS "admin puede eliminar archivos del portafolio" ON storage.objects;
CREATE POLICY "admin puede eliminar archivos del portafolio"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id IN ('portfolio-images', 'portfolio-cv')
    AND public.es_admin()
  );
