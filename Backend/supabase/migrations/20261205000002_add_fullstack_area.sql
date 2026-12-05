-- Agregar el área 'fullstack' a los enums de habilidad y tecnologia

ALTER TYPE public.categoria_habilidad ADD VALUE IF NOT EXISTS 'fullstack';
ALTER TYPE public.categoria_tecnologia ADD VALUE IF NOT EXISTS 'fullstack';

NOTIFY pgrst, 'reload schema';
