import {
  getPerfilModel,
  getPerfilIdModel,
  updatePerfilModel,
} from '../models/perfil.models.js';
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

  return actualizado;
}
