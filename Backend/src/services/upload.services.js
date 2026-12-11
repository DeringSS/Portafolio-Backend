import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { uploadFileModel, removeFilesModel } from '../models/upload.models.js';
import { AppError } from '../utils/appError.js';
import { validateImageFile, validatePdfFile } from '../utils/fileValidation.js';

export const BUCKET_IMAGES = 'portfolio-images';
export const BUCKET_CV = 'portfolio-cv';

const CARPETAS_IMAGEN = ['perfil', 'proyecto', 'tecnologia', 'educacion', 'habilidad', 'general'];

export function extractStoragePath(url, bucket) {
  if (!url || typeof url !== 'string' || !bucket) return null;

  try {
    const rawWithoutQuery = url.split(/[?#]/)[0];
    const schemeEnd = rawWithoutQuery.indexOf('://');
    if (schemeEnd === -1) return null;
    const rawPathStart = rawWithoutQuery.indexOf('/', schemeEnd + 3);
    if (rawPathStart === -1) return null;
    const rawSegments = rawWithoutQuery.slice(rawPathStart + 1).split('/');
    if (
      rawSegments.some((seg) => {
        const decodedSeg = decodeURIComponent(seg);
        return decodedSeg === '.' || decodedSeg === '..' || decodedSeg.includes('\\');
      })
    ) {
      return null;
    }

    const supabaseOrigin = new URL(env.supabaseUrl).origin;
    const parsed = new URL(url);
    if (parsed.origin !== supabaseOrigin) return null;

    const prefix = `/storage/v1/object/public/${bucket}/`;
    if (!parsed.pathname.startsWith(prefix)) return null;

    const rawPath = parsed.pathname.slice(prefix.length);
    const decoded = decodeURIComponent(rawPath);
    if (!decoded || decoded.startsWith('/')) return null;

    const segments = decoded.split('/');
    if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

export async function cleanupStorageUrls(supabaseClient, bucket, urls) {
  const urlList = Array.isArray(urls) ? urls : [urls];
  const paths = [
    ...new Set(urlList.map((u) => extractStoragePath(u, bucket)).filter(Boolean)),
  ];
  if (paths.length === 0) return [];

  try {
    await removeFilesModel(supabaseClient, bucket, paths);
    return paths;
  } catch {
    // Mejor esfuerzo: no fallar la mutación en BD si Storage falla o el archivo ya no existe
    return [];
  }
}

export async function cleanupReplacedUrl(supabaseClient, bucket, previousUrl, nextUrl) {
  if (!previousUrl || previousUrl === nextUrl) return [];
  return await cleanupStorageUrls(supabaseClient, bucket, [previousUrl]);
}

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
