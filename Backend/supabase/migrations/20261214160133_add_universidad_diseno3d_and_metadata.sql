-- 1. Agregar 'diseno_3d' a categoria_habilidad y categoria_tecnologia
ALTER TYPE public.categoria_habilidad ADD VALUE IF NOT EXISTS 'diseno_3d';
ALTER TYPE public.categoria_tecnologia ADD VALUE IF NOT EXISTS 'diseno_3d';

-- 2. Actualizar tipo_experiencia a ('laboral', 'freelance', 'universidad') sin perder datos
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'tipo_experiencia' AND e.enumlabel = 'personal'
  ) THEN
    CREATE TYPE public.tipo_experiencia_v2 AS ENUM ('laboral', 'freelance', 'universidad');
    ALTER TABLE public.experiencia
      ALTER COLUMN tipo TYPE public.tipo_experiencia_v2
      USING (
        CASE tipo::text
          WHEN 'laboral' THEN 'laboral'::public.tipo_experiencia_v2
          WHEN 'freelance' THEN 'freelance'::public.tipo_experiencia_v2
          ELSE 'universidad'::public.tipo_experiencia_v2
        END
      );
    DROP TYPE public.tipo_experiencia;
    ALTER TYPE public.tipo_experiencia_v2 RENAME TO tipo_experiencia;
  ELSE
    ALTER TYPE public.tipo_experiencia ADD VALUE IF NOT EXISTS 'universidad';
  END IF;
END $$;

-- 3. Restringir public.proyecto.categoria a ('Laboral', 'Freelance', 'Universidad') y agregar cliente y rol
ALTER TABLE public.proyecto
  ADD COLUMN IF NOT EXISTS cliente text,
  ADD COLUMN IF NOT EXISTS rol text;

ALTER TABLE public.proyecto
  DROP CONSTRAINT IF EXISTS proyecto_categoria_check;

ALTER TABLE public.proyecto
  ADD CONSTRAINT proyecto_categoria_check
  CHECK (categoria IN ('Laboral', 'Freelance', 'Universidad'));

-- 4. Agregar ubicacion en public.perfil
ALTER TABLE public.perfil
  ADD COLUMN IF NOT EXISTS ubicacion text;

-- 5. Agregar estado académico (estado_educacion) y nota_estado en public.educacion_certificacion
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'estado_educacion'
  ) THEN
    CREATE TYPE public.estado_educacion AS ENUM ('obtenido', 'pendiente_titulacion', 'en_curso');
  END IF;
END $$;

ALTER TABLE public.educacion_certificacion
  ADD COLUMN IF NOT EXISTS estado public.estado_educacion NOT NULL DEFAULT 'obtenido',
  ADD COLUMN IF NOT EXISTS nota_estado text;
