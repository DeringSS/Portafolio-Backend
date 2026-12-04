import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { getResumenAdminController } from '../controllers/admin.controllers.js';

const router = Router();

router.get('/resumen', requireAuth, getResumenAdminController);

export default router;
