import { z } from 'zod';

export const uuidSchema = z.string().uuid('Debe ser un UUID válido');

export const idParamSchema = z.object({
  id: uuidSchema,
});

export const safeUrlSchema = z
  .string()
  .trim()
  .max(2048, 'La URL es demasiado larga')
  .url('URL inválida')
  .refine((val) => {
    try {
      const { protocol } = new URL(val);
      return protocol === 'http:' || protocol === 'https:';
    } catch {
      return false;
    }
  }, 'La URL debe usar protocolo http o https');

export const nullableSafeUrlSchema = z.preprocess(
  (val) => (val === '' ? null : val),
  safeUrlSchema.nullable().optional()
);

const RELATIVE_LINK_REGEX = /^(#[a-zA-Z0-9_-]+|\/(?!\/)[a-zA-Z0-9\-._~/#?=&%]*)$/;

export const nullableSafeLinkSchema = z.preprocess(
  (val) => (val === '' ? null : val),
  z
    .string()
    .trim()
    .max(2048, 'El enlace es demasiado largo')
    .refine((val) => {
      if (RELATIVE_LINK_REGEX.test(val)) return true;
      try {
        const { protocol } = new URL(val);
        return protocol === 'http:' || protocol === 'https:';
      } catch {
        return false;
      }
    }, 'El enlace debe ser una URL http/https o una ruta relativa válida')
    .nullable()
    .optional()
);

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener formato YYYY-MM-DD')
  .refine((val) => {
    const [year, month, day] = val.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, 'La fecha no existe en el calendario');

export const nullableIsoDateSchema = z.preprocess(
  (val) => (val === '' ? null : val),
  isoDateSchema.nullable().optional()
);

export function nullableTextSchema(maxLen, fieldName = 'El campo') {
  return z.preprocess(
    (val) => (val === '' ? null : val),
    z
      .string()
      .trim()
      .max(maxLen, `${fieldName} no puede exceder ${maxLen} caracteres`)
      .nullable()
      .optional()
  );
}

export const AREAS_CLASIFICACION = [
  'frontend',
  'backend',
  'fullstack',
  'devops',
  'base_datos',
  'diseno_3d',
  'herramientas',
  'ciberseguridad',
  'movil',
  'ia',
  'otros',
];

export const CATEGORIAS_PROYECTO = ['Laboral', 'Freelance', 'Universidad'];

export const TIPOS_EXPERIENCIA = ['laboral', 'freelance', 'universidad'];

export const ESTADOS_EDUCACION = ['obtenido', 'pendiente_titulacion', 'en_curso'];

export const TIPOS_TECNOLOGIA = [
  'lenguaje',
  'framework',
  'libreria',
  'base_datos',
  'herramienta',
  'plataforma',
  'otros',
];
