import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  TIPOS_EXPERIENCIA,
  idParamSchema,
  isoDateSchema,
  nullableIsoDateSchema,
  nullableTextSchema,
  uuidSchema,
} from '../utils/validators.js';
import {
  getExperienciasController,
  getExperienciaByIdController,
  createExperienciaController,
  updateExperienciaController,
  deleteExperienciaController,
} from '../controllers/experiencia.controllers.js';

const listExperienciaQuerySchema = z.object({
  tipo: z.enum(TIPOS_EXPERIENCIA, {
    error: `tipo debe ser uno de: ${TIPOS_EXPERIENCIA.join(', ')}`,
  }).optional(),
});

const tecnologiaIdsSchema = z
  .array(uuidSchema)
  .max(50, 'No puedes asociar más de 50 tecnologías')
  .optional();

const createExperienciaSchema = z
  .object({
    empresa_o_proyecto: z.string().trim().min(1, 'empresa_o_proyecto es requerido').max(200),
    rol: z.string().trim().min(1, 'rol es requerido').max(150),
    tipo: z.enum(TIPOS_EXPERIENCIA, {
      error: `tipo debe ser uno de: ${TIPOS_EXPERIENCIA.join(', ')}`,
    }),
    fecha_inicio: isoDateSchema,
    fecha_fin: nullableIsoDateSchema,
    orden: z.coerce.number().int().min(0).max(9999).optional(),
    descripcion: nullableTextSchema(5000, 'descripcion'),
    logros: nullableTextSchema(5000, 'logros'),
    tecnologia_ids: tecnologiaIdsSchema,
  })
  .refine((data) => !data.fecha_fin || data.fecha_fin >= data.fecha_inicio, {
    message: 'fecha_fin no puede ser anterior a fecha_inicio',
    path: ['fecha_fin'],
  });

const updateExperienciaSchema = z
  .object({
    empresa_o_proyecto: z
      .string()
      .trim()
      .min(1, 'empresa_o_proyecto no puede estar vacío')
      .max(200)
      .optional(),
    rol: z.string().trim().min(1, 'rol no puede estar vacío').max(150).optional(),
    tipo: z
      .enum(TIPOS_EXPERIENCIA, {
        error: `tipo debe ser uno de: ${TIPOS_EXPERIENCIA.join(', ')}`,
      })
      .optional(),
    fecha_inicio: isoDateSchema.optional(),
    fecha_fin: nullableIsoDateSchema,
    orden: z.coerce.number().int().min(0).max(9999).optional(),
    descripcion: nullableTextSchema(5000, 'descripcion'),
    logros: nullableTextSchema(5000, 'logros'),
    tecnologia_ids: tecnologiaIdsSchema,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo válido para actualizar',
  })
  .refine(
    (data) => !data.fecha_inicio || !data.fecha_fin || data.fecha_fin >= data.fecha_inicio,
    {
      message: 'fecha_fin no puede ser anterior a fecha_inicio',
      path: ['fecha_fin'],
    }
  );

const router = Router();

router.get('/', validate({ query: listExperienciaQuerySchema }), getExperienciasController);
router.get('/:id', validate({ params: idParamSchema }), getExperienciaByIdController);
router.post(
  '/',
  requireAuth,
  validate({ body: createExperienciaSchema }),
  createExperienciaController
);
router.put(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateExperienciaSchema }),
  updateExperienciaController
);
router.delete('/:id', requireAuth, validate({ params: idParamSchema }), deleteExperienciaController);

export default router;
