import { obtenerPerfil, actualizarPerfil } from '../services/perfil.services.js';

export async function getPerfilPublico(_req, res) {
  const perfil = await obtenerPerfil();
  return res.status(200).json(perfil);
}

export async function editarPerfil(req, res) {
  const perfil = await actualizarPerfil(req.supabase, req.body);
  return res.status(200).json(perfil);
}
