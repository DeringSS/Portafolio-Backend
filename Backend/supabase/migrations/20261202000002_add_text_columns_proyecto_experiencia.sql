-- Migración 2 (Bloque A): Columnas de texto base en español para proyecto y experiencia
-- Mantiene intactas las tablas de traducción para futura fase i18n.

ALTER TABLE public.proyecto
  ADD COLUMN IF NOT EXISTS titulo text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS descripcion_corta text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS descripcion text,
  ADD COLUMN IF NOT EXISTS problema text,
  ADD COLUMN IF NOT EXISTS solucion text,
  ADD COLUMN IF NOT EXISTS resultado text,
  ADD COLUMN IF NOT EXISTS retos_tecnicos text;

ALTER TABLE public.experiencia
  ADD COLUMN IF NOT EXISTS descripcion text,
  ADD COLUMN IF NOT EXISTS logros text;
