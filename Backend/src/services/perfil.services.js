import {
  getPerfilModel,
  getPerfilIdModel,
  updatePerfilModel,
} from '../models/perfil.models.js';
import { BUCKET_IMAGES, cleanupReplacedUrl } from './upload.services.js';
import { AppError } from '../utils/appError.js';

export async function obtenerPerfil() {
  const perfil = await getPerfilModel();
  if (!perfil) {
    throw new AppError('Perfil no encontrado', 404);
  }
  return perfil;
}

export async function actualizarPerfil(supabaseClient, cambios) {
  const existente = await getPerfilIdModel(supabaseClient);
  if (!existente) {
    throw new AppError('Perfil no encontrado', 404);
  }

  const actualizado = await updatePerfilModel(supabaseClient, existente.id, cambios);
  if (!actualizado) {
    throw new AppError('Perfil no encontrado', 404);
  }

  if (cambios.foto_url !== undefined) {
    await cleanupReplacedUrl(supabaseClient, BUCKET_IMAGES, existente.foto_url, actualizado.foto_url);
  }

  return actualizado;
}
