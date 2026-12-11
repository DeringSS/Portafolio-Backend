import {
  getEducacionesModel,
  getEducacionByIdModel,
  createEducacionModel,
  updateEducacionModel,
  deleteEducacionModel,
} from '../models/educacion.models.js';
import { BUCKET_IMAGES, cleanupReplacedUrl, cleanupStorageUrls } from './upload.services.js';
import { AppError } from '../utils/appError.js';

export async function getEducacionesService(tipo) {
  return await getEducacionesModel(tipo);
}

export async function getEducacionByIdService(id) {
  const registro = await getEducacionByIdModel(id);
  if (!registro) {
    throw new AppError('Registro de educación no encontrado', 404);
  }
  return registro;
}

export async function createEducacionService(supabaseClient, datos) {
  return await createEducacionModel(supabaseClient, datos);
}

export async function updateEducacionService(supabaseClient, id, cambios) {
  let actual = null;
  if (
    cambios.fecha_inicio !== undefined ||
    cambios.fecha_fin !== undefined ||
    cambios.logo_url !== undefined
  ) {
    actual = await getEducacionByIdModel(id, supabaseClient);
    if (!actual) {
      throw new AppError('Registro de educación no encontrado', 404);
    }
    const inicio =
      cambios.fecha_inicio !== undefined ? cambios.fecha_inicio : actual.fecha_inicio;
    const fin = cambios.fecha_fin !== undefined ? cambios.fecha_fin : actual.fecha_fin;
    if (inicio && fin && fin < inicio) {
      throw new AppError('fecha_fin no puede ser anterior a fecha_inicio', 400);
    }
  }

  const actualizado = await updateEducacionModel(supabaseClient, id, cambios);
  if (!actualizado) {
    throw new AppError('Registro de educación no encontrado', 404);
  }

  if (cambios.logo_url !== undefined) {
    await cleanupReplacedUrl(supabaseClient, BUCKET_IMAGES, actual.logo_url, actualizado.logo_url);
  }

  return actualizado;
}

export async function deleteEducacionService(supabaseClient, id) {
  const eliminado = await deleteEducacionModel(supabaseClient, id);
  if (!eliminado) {
    throw new AppError('Registro de educación no encontrado', 404);
  }

  await cleanupStorageUrls(supabaseClient, BUCKET_IMAGES, [eliminado.logo_url]);
  return true;
}
