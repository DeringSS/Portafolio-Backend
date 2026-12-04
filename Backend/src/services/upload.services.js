import crypto from 'node:crypto';
import { uploadFileModel } from '../models/upload.models.js';
import { AppError } from '../utils/appError.js';
import { validateImageFile, validatePdfFile } from '../utils/fileValidation.js';

export const BUCKET_IMAGES = 'portfolio-images';
export const BUCKET_CV = 'portfolio-cv';

const CARPETAS_IMAGEN = ['perfil', 'proyecto', 'tecnologia', 'educacion', 'habilidad', 'general'];

export async function uploadImagenService(supabaseClient, file, carpeta = 'general') {
  const folder = String(carpeta || 'general').trim().toLowerCase();
  if (!CARPETAS_IMAGEN.includes(folder)) {
    throw new AppError(
      `Carpeta inválida. Valores permitidos: ${CARPETAS_IMAGEN.join(', ')}`,
      400
    );
  }

  const { contentType, extension } = validateImageFile(file);
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;

  const uploaded = await uploadFileModel(
    supabaseClient,
    BUCKET_IMAGES,
    path,
    file.buffer,
    contentType
  );

  return {
    url: uploaded.url,
    path: uploaded.path,
    bucket: BUCKET_IMAGES,
    content_type: contentType,
    size: file.size,
  };
}

export async function uploadCvService(supabaseClient, file) {
  const { contentType, extension } = validatePdfFile(file);
  const path = `cv/${crypto.randomUUID()}.${extension}`;

  const uploaded = await uploadFileModel(
    supabaseClient,
    BUCKET_CV,
    path,
    file.buffer,
    contentType
  );

  return {
    url: uploaded.url,
    path: uploaded.path,
    bucket: BUCKET_CV,
    content_type: contentType,
    size: file.size,
  };
}
