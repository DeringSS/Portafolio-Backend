import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  idParamSchema,
  nullableIsoDateSchema,
  nullableSafeUrlSchema,
} from '../utils/validators.js';
import {
  getEducacionesController,
  getEducacionByIdController,
  createEducacionController,
  updateEducacionController,
  deleteEducacionController,
} from '../controllers/educacion.controllers.js';

const TIPOS_EDUCACION = ['educacion', 'certificacion'];

const listEducacionQuerySchema = z.object({
  tipo: z.enum(TIPOS_EDUCACION).optional(),
});

const educacionBaseShape = {
  tipo: z.enum(TIPOS_EDUCACION, {
    error: `tipo debe ser uno de: ${TIPOS_EDUCACION.join(', ')}`,
  }),
  institucion: z.string().trim().min(1, 'institucion es requerida').max(200),
  titulo: z.string().trim().min(1, 'titulo es requerido').max(200),
  fecha_inicio: nullableIsoDateSchema,
  fecha_fin: nullableIsoDateSchema,
  credencial_url: nullableSafeUrlSchema,
  logo_url: nullableSafeUrlSchema,
  orden: z.coerce.number().int().min(0).max(9999).optional(),
};

const createEducacionSchema = z
  .object(educacionBaseShape)
  .refine(
    (data) => !data.fecha_inicio || !data.fecha_fin || data.fecha_fin >= data.fecha_inicio,
    {
      message: 'fecha_fin no puede ser anterior a fecha_inicio',
      path: ['fecha_fin'],
    }
  );

const updateEducacionSchema = z
  .object({
    tipo: educacionBaseShape.tipo.optional(),
    institucion: z.string().trim().min(1, 'institucion no puede estar vacía').max(200).optional(),
    titulo: z.string().trim().min(1, 'titulo no puede estar vacío').max(200).optional(),
    fecha_inicio: nullableIsoDateSchema,
    fecha_fin: nullableIsoDateSchema,
    credencial_url: nullableSafeUrlSchema,
    logo_url: nullableSafeUrlSchema,
    orden: educacionBaseShape.orden,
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

router.get('/', validate({ query: listEducacionQuerySchema }), getEducacionesController);
router.get('/:id', validate({ params: idParamSchema }), getEducacionByIdController);
router.post('/', requireAuth, validate({ body: createEducacionSchema }), createEducacionController);
router.put(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateEducacionSchema }),
  updateEducacionController
);
router.delete('/:id', requireAuth, validate({ params: idParamSchema }), deleteEducacionController);

export default router;
