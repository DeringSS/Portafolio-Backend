import {
  getHabilidadesModel,
  getHabilidadByIdModel,
  createHabilidadModel,
  updateHabilidadModel,
  deleteHabilidadModel,
} from '../models/habilidad.models.js';
import { BUCKET_IMAGES, cleanupReplacedUrl, cleanupStorageUrls } from './upload.services.js';
import { AppError } from '../utils/appError.js';

export async function getHabilidadesService(filtros = {}) {
  return await getHabilidadesModel(filtros);
}

export async function getHabilidadByIdService(id) {
  const habilidad = await getHabilidadByIdModel(id);
  if (!habilidad) {
    throw new AppError('Habilidad no encontrada', 404);
  }
  return habilidad;
}

export async function createHabilidadService(supabaseClient, datos) {
  return await createHabilidadModel(supabaseClient, datos);
}

export async function updateHabilidadService(supabaseClient, id, cambios) {
  const anterior =
    cambios.icono_url !== undefined ? await getHabilidadByIdModel(id, supabaseClient) : null;

  const actualizada = await updateHabilidadModel(supabaseClient, id, cambios);
  if (!actualizada) {
    throw new AppError('Habilidad no encontrada', 404);
  }

  if (cambios.icono_url !== undefined) {
    await cleanupReplacedUrl(
      supabaseClient,
      BUCKET_IMAGES,
      anterior?.icono_url,
      actualizada.icono_url
    );
  }

  return actualizada;
}

export async function deleteHabilidadService(supabaseClient, id) {
  const eliminada = await deleteHabilidadModel(supabaseClient, id);
  if (!eliminada) {
    throw new AppError('Habilidad no encontrada', 404);
  }

  await cleanupStorageUrls(supabaseClient, BUCKET_IMAGES, [eliminada.icono_url]);
  return true;
}
