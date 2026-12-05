import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  AREAS_CLASIFICACION,
  TIPOS_TECNOLOGIA,
  idParamSchema,
  nullableSafeUrlSchema,
} from '../utils/validators.js';
import {
  getHabilidadesController,
  getHabilidadByIdController,
  createHabilidadController,
  updateHabilidadController,
  deleteHabilidadController,
} from '../controllers/habilidad.controllers.js';

const listHabilidadQuerySchema = z.object({
  categoria: z.enum(AREAS_CLASIFICACION).optional(),
  tipo: z.enum(TIPOS_TECNOLOGIA).optional(),
});

const createHabilidadSchema = z.object({
  nombre: z.string().trim().min(1, 'nombre es requerido').max(100),
  categoria: z.enum(AREAS_CLASIFICACION, {
    error: `categoria debe ser una de: ${AREAS_CLASIFICACION.join(', ')}`,
  }),
  tipo: z
    .enum(TIPOS_TECNOLOGIA, {
      error: `tipo debe ser uno de: ${TIPOS_TECNOLOGIA.join(', ')}`,
    })
    .default('herramienta'),
  nivel: z
    .number()
    .int('nivel debe ser un número entero')
    .min(1, 'nivel mínimo es 1')
    .max(5, 'nivel máximo es 5')
    .nullable()
    .optional(),
  anos_uso: z
    .number()
    .int('anos_uso debe ser un número entero')
    .min(0, 'anos_uso no puede ser negativo')
    .max(60, 'anos_uso inválido')
    .nullable()
    .optional(),
  icono_url: nullableSafeUrlSchema,
  orden: z.number().int().min(0).max(9999).optional(),
});

const updateHabilidadSchema = z
  .object({
    nombre: z.string().trim().min(1, 'nombre no puede estar vacío').max(100).optional(),
    categoria: z
      .enum(AREAS_CLASIFICACION, {
        error: `categoria debe ser una de: ${AREAS_CLASIFICACION.join(', ')}`,
      })
      .optional(),
    tipo: z
      .enum(TIPOS_TECNOLOGIA, {
        error: `tipo debe ser uno de: ${TIPOS_TECNOLOGIA.join(', ')}`,
      })
      .optional(),
    nivel: createHabilidadSchema.shape.nivel,
    anos_uso: createHabilidadSchema.shape.anos_uso,
    icono_url: nullableSafeUrlSchema,
    orden: createHabilidadSchema.shape.orden,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo válido para actualizar',
  });

const router = Router();

router.get('/', validate({ query: listHabilidadQuerySchema }), getHabilidadesController);
router.get('/:id', validate({ params: idParamSchema }), getHabilidadByIdController);
router.post('/', requireAuth, validate({ body: createHabilidadSchema }), createHabilidadController);
router.put(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateHabilidadSchema }),
  updateHabilidadController
);
router.patch(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateHabilidadSchema }),
  updateHabilidadController
);
router.delete('/:id', requireAuth, validate({ params: idParamSchema }), deleteHabilidadController);

export default router;
