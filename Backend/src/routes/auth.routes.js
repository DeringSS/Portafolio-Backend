import { Router } from 'express';
import { z } from 'zod';
import { login, me } from '../controllers/auth.controllers.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { loginLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const loginSchema = z.object({
  email: z.string().trim().email('Email inválido'),
  password: z.string().min(1, 'Password requerido').max(128, 'Password demasiado largo'),
});

const router = Router();

router.post('/login', loginLimiter, validate({ body: loginSchema }), login);
router.get('/me', requireAuth, me);

export default router;
