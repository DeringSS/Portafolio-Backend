import {
  getCvActivoModel,
  getCvsAdminModel,
  getCvByIdModel,
  desactivarTodosCvModel,
  createCvModel,
  activarCvModel,
  deleteCvModel,
  syncPerfilCvUrlModel,
} from '../models/cv.models.js';
import { removeFileModel } from '../models/upload.models.js';
import { BUCKET_CV } from './upload.services.js';
import { AppError } from '../utils/appError.js';

function extraerStoragePath(archivoUrl, bucket) {
  try {
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = archivoUrl.indexOf(marker);
    if (idx === -1) return null;
    const rawPath = archivoUrl.slice(idx + marker.length).split('?')[0];
    return decodeURIComponent(rawPath) || null;
  } catch {
    return null;
  }
}

export async function getCvActivoService() {
  const cv = await getCvActivoModel();
  if (!cv) {
    throw new AppError('No hay un CV activo configurado', 404);
  }
  return cv;
}

export async function getCvsAdminService(supabaseClient) {
  return await getCvsAdminModel(supabaseClient);
}

export async function createCvService(supabaseClient, datos) {
  if (datos.activo) {
    await desactivarTodosCvModel(supabaseClient);
  }

  const creado = await createCvModel(supabaseClient, datos);

  if (creado.activo) {
    await syncPerfilCvUrlModel(supabaseClient, creado.archivo_url);
  }

  return creado;
}

export async function activarCvService(supabaseClient, id) {
  const existente = await getCvByIdModel(supabaseClient, id);
  if (!existente) {
    throw new AppError('Registro de CV no encontrado', 404);
  }

  await desactivarTodosCvModel(supabaseClient);
  const activado = await activarCvModel(supabaseClient, id);
  await syncPerfilCvUrlModel(supabaseClient, activado.archivo_url);

  return activado;
}

export async function deleteCvService(supabaseClient, id) {
  const eliminado = await deleteCvModel(supabaseClient, id);
  if (!eliminado) {
    throw new AppError('Registro de CV no encontrado', 404);
  }

  if (eliminado.activo) {
    await syncPerfilCvUrlModel(supabaseClient, null);
  }

  const storagePath = extraerStoragePath(eliminado.archivo_url, BUCKET_CV);
  if (storagePath) {
    try {
      await removeFileModel(supabaseClient, BUCKET_CV, storagePath);
    } catch {
      // No bloqueamos la eliminación del registro si el objeto ya no estaba en Storage
    }
  }

  return true;
}
