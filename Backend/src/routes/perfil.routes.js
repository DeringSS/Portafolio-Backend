import { Router } from 'express';
import { z } from 'zod';
import { getPerfilPublico, editarPerfil } from '../controllers/perfil.controllers.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  nullableSafeUrlSchema,
  nullableSafeLinkSchema,
  nullableTextSchema,
} from '../utils/validators.js';

const updatePerfilSchema = z
  .object({
    nombre: z.string().trim().min(1, 'nombre no puede estar vacío').max(150).optional(),
    rol_titulo: z.string().trim().min(1, 'rol_titulo no puede estar vacío').max(150).optional(),
    ubicacion: nullableTextSchema(150, 'ubicacion'),
    frase_diferenciadora: nullableTextSchema(300, 'frase_diferenciadora'),
    bio_corta: nullableTextSchema(600, 'bio_corta'),
    bio_larga: nullableTextSchema(5000, 'bio_larga'),
    foto_url: nullableSafeUrlSchema,
    cta_texto: nullableTextSchema(100, 'cta_texto'),
    cta_link: nullableSafeLinkSchema,
    email: z.preprocess(
      (val) => (val === '' ? null : val),
      z.string().trim().email('Email inválido').max(255).nullable().optional()
    ),
    github_url: nullableSafeUrlSchema,
    linkedin_url: nullableSafeUrlSchema,
    cv_url_activo: nullableSafeUrlSchema,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo válido para actualizar',
  });

const router = Router();

router.get('/', getPerfilPublico);
router.put('/', requireAuth, validate({ body: updatePerfilSchema }), editarPerfil);

export default router;
