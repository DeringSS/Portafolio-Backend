import {
  getTecnologiasModel,
  getTecnologiaByIdModel,
  createTecnologiaModel,
  updateTecnologiaModel,
  deleteTecnologiaModel,
} from '../models/tecnologia.models.js';
import { BUCKET_IMAGES, cleanupReplacedUrl, cleanupStorageUrls } from './upload.services.js';
import { AppError } from '../utils/appError.js';

export async function getTecnologiasService(filtros = {}) {
  return await getTecnologiasModel(filtros);
}

export async function getTecnologiaByIdService(id) {
  const tecnologia = await getTecnologiaByIdModel(id);
  if (!tecnologia) {
    throw new AppError('Tecnología no encontrada', 404);
  }
  return tecnologia;
}

export async function createTecnologiaService(supabaseClient, datos) {
  return await createTecnologiaModel(supabaseClient, datos);
}

export async function updateTecnologiaService(supabaseClient, id, cambios) {
  const anterior =
    cambios.icono_url !== undefined ? await getTecnologiaByIdModel(id, supabaseClient) : null;

  const actualizada = await updateTecnologiaModel(supabaseClient, id, cambios);
  if (!actualizada) {
    throw new AppError('Tecnología no encontrada', 404);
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

export async function deleteTecnologiaService(supabaseClient, id) {
  const eliminada = await deleteTecnologiaModel(supabaseClient, id);
  if (!eliminada) {
    throw new AppError('Tecnología no encontrada', 404);
  }

  await cleanupStorageUrls(supabaseClient, BUCKET_IMAGES, [eliminada.icono_url]);
  return true;
}
