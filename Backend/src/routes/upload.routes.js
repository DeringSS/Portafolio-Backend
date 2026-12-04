import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.middleware.js';
import { MAX_IMAGE_BYTES, MAX_PDF_BYTES } from '../utils/fileValidation.js';
import { uploadImagenController, uploadCvController } from '../controllers/upload.controllers.js';

const uploadImageMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: 1,
  },
}).single('file');

const uploadPdfMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PDF_BYTES,
    files: 1,
  },
}).single('file');

const router = Router();

router.post('/imagen', requireAuth, uploadImageMiddleware, uploadImagenController);
router.post('/cv', requireAuth, uploadPdfMiddleware, uploadCvController);

export default router;
