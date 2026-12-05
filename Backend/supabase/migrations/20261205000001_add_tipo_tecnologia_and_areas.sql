-- Agregar nuevas áreas ('movil', 'ia') y el enum/columna tipo_tecnologia en habilidad y tecnologia

ALTER TYPE public.categoria_habilidad ADD VALUE IF NOT EXISTS 'movil';
ALTER TYPE public.categoria_habilidad ADD VALUE IF NOT EXISTS 'ia';

ALTER TYPE public.categoria_tecnologia ADD VALUE IF NOT EXISTS 'movil';
ALTER TYPE public.categoria_tecnologia ADD VALUE IF NOT EXISTS 'ia';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'tipo_tecnologia'
      AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.tipo_tecnologia AS ENUM (
      'lenguaje',
      'framework',
      'libreria',
      'base_datos',
      'herramienta',
      'plataforma',
      'otros'
    );
  END IF;
END $$;

ALTER TABLE public.habilidad
  ADD COLUMN IF NOT EXISTS tipo public.tipo_tecnologia NOT NULL DEFAULT 'herramienta';

ALTER TABLE public.tecnologia
  ADD COLUMN IF NOT EXISTS tipo public.tipo_tecnologia NOT NULL DEFAULT 'herramienta';

CREATE INDEX IF NOT EXISTS idx_habilidad_tipo ON public.habilidad USING btree (tipo);
CREATE INDEX IF NOT EXISTS idx_tecnologia_tipo ON public.tecnologia USING btree (tipo);

NOTIFY pgrst, 'reload schema';
