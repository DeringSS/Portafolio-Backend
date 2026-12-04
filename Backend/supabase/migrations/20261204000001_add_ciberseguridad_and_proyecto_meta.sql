-- Fase 1 (Migración 1): Agregar 'ciberseguridad' a los enums y campos SEO a proyecto

ALTER TYPE public.categoria_habilidad ADD VALUE IF NOT EXISTS 'ciberseguridad';
ALTER TYPE public.categoria_tecnologia ADD VALUE IF NOT EXISTS 'ciberseguridad';

ALTER TABLE public.proyecto
  ADD COLUMN IF NOT EXISTS meta_title text,
  ADD COLUMN IF NOT EXISTS meta_description text;
