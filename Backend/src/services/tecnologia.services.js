import {
  getTecnologiasModel,
  getTecnologiaByIdModel,
  createTecnologiaModel,
  updateTecnologiaModel,
  deleteTecnologiaModel,
} from '../models/tecnologia.models.js';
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
  const actualizada = await updateTecnologiaModel(supabaseClient, id, cambios);
  if (!actualizada) {
    throw new AppError('Tecnología no encontrada', 404);
  }
  return actualizada;
}

export async function deleteTecnologiaService(supabaseClient, id) {
  const eliminada = await deleteTecnologiaModel(supabaseClient, id);
  if (!eliminada) {
    throw new AppError('Tecnología no encontrada', 404);
  }
  return true;
}
