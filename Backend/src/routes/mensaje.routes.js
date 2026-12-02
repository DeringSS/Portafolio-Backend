import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { contactLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { idParamSchema } from '../utils/validators.js';
import {
  createMensajePublicoController,
  getMensajesController,
  getMensajeByIdController,
  updateMensajeController,
  deleteMensajeController,
} from '../controllers/mensaje.controllers.js';

const noHtml = (val) => !/[<>]/.test(val);

const createMensajeSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede exceder 100 caracteres')
    .refine(noHtml, 'No se permiten caracteres HTML en el nombre'),
  email: z
    .string()
    .trim()
    .email('Email inválido')
    .max(254, 'El email es demasiado largo'),
  mensaje: z
    .string()
    .trim()
    .min(10, 'El mensaje debe tener al menos 10 caracteres')
    .max(2000, 'El mensaje no puede exceder 2000 caracteres')
    .refine(noHtml, 'No se permite contenido HTML en el mensaje'),
  website: z.string().max(200).optional(),
});

const listMensajeQuerySchema = z.object({
  leido: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
});

const updateMensajeSchema = z
  .object({
    leido: z.boolean().optional(),
    respondido: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos leido o respondido para actualizar',
  });

const router = Router();

// Público (con rate limiting y honeypot)
router.post('/', contactLimiter, validate({ body: createMensajeSchema }), createMensajePublicoController);

// Protegido (solo admin)
router.get('/', requireAuth, validate({ query: listMensajeQuerySchema }), getMensajesController);
router.get('/:id', requireAuth, validate({ params: idParamSchema }), getMensajeByIdController);
router.patch(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateMensajeSchema }),
  updateMensajeController
);
router.delete('/:id', requireAuth, validate({ params: idParamSchema }), deleteMensajeController);

export default router;
