import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { idParamSchema, nullableSafeUrlSchema } from '../utils/validators.js';
import {
  getTecnologiasController,
  getTecnologiaByIdController,
  createTecnologiaController,
  updateTecnologiaController,
  deleteTecnologiaController,
} from '../controllers/tecnologia.controllers.js';

const CATEGORIAS_TECNOLOGIA = [
  'frontend',
  'backend',
  'devops',
  'base_datos',
  'herramientas',
  'ciberseguridad',
  'otros',
];

const listTecnologiaQuerySchema = z.object({
  categoria: z.enum(CATEGORIAS_TECNOLOGIA).optional(),
});

const createTecnologiaSchema = z.object({
  nombre: z.string().trim().min(1, 'nombre es requerido').max(100),
  categoria: z.enum(CATEGORIAS_TECNOLOGIA, {
    error: `categoria debe ser una de: ${CATEGORIAS_TECNOLOGIA.join(', ')}`,
  }),
  icono_url: nullableSafeUrlSchema,
});

const updateTecnologiaSchema = z
  .object({
    nombre: z.string().trim().min(1, 'nombre no puede estar vacío').max(100).optional(),
    categoria: z
      .enum(CATEGORIAS_TECNOLOGIA, {
        error: `categoria debe ser una de: ${CATEGORIAS_TECNOLOGIA.join(', ')}`,
      })
      .optional(),
    icono_url: nullableSafeUrlSchema,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo válido para actualizar',
  });

const router = Router();

router.get('/', validate({ query: listTecnologiaQuerySchema }), getTecnologiasController);
router.get('/:id', validate({ params: idParamSchema }), getTecnologiaByIdController);
router.post('/', requireAuth, validate({ body: createTecnologiaSchema }), createTecnologiaController);
router.put(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateTecnologiaSchema }),
  updateTecnologiaController
);
router.delete('/:id', requireAuth, validate({ params: idParamSchema }), deleteTecnologiaController);

export default router;
