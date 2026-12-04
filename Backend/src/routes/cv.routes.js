import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { idParamSchema, nullableTextSchema, safeUrlSchema } from '../utils/validators.js';
import {
  getCvActivoController,
  getCvsAdminController,
  createCvController,
  activarCvController,
  deleteCvController,
} from '../controllers/cv.controllers.js';

const createCvSchema = z.object({
  archivo_url: safeUrlSchema,
  version: nullableTextSchema(100, 'version'),
  activo: z.boolean().optional().default(false),
});

const router = Router();

// Público
router.get('/activo', getCvActivoController);

// Admin
router.get('/', requireAuth, getCvsAdminController);
router.post('/', requireAuth, validate({ body: createCvSchema }), createCvController);
router.patch('/:id/activar', requireAuth, validate({ params: idParamSchema }), activarCvController);
router.delete('/:id', requireAuth, validate({ params: idParamSchema }), deleteCvController);

export default router;
