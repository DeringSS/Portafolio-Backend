import {
  getHabilidadesService,
  getHabilidadByIdService,
  createHabilidadService,
  updateHabilidadService,
  deleteHabilidadService,
} from '../services/habilidad.services.js';

export async function getHabilidadesController(req, res) {
  const { categoria, tipo } = req.validated?.query || {};
  const habilidades = await getHabilidadesService({ categoria, tipo });
  return res.status(200).json(habilidades);
}

export async function getHabilidadByIdController(req, res) {
  const habilidad = await getHabilidadByIdService(req.params.id);
  return res.status(200).json(habilidad);
}

export async function createHabilidadController(req, res) {
  const nueva = await createHabilidadService(req.supabase, req.body);
  return res.status(201).json(nueva);
}

export async function updateHabilidadController(req, res) {
  const actualizada = await updateHabilidadService(req.supabase, req.params.id, req.body);
  return res.status(200).json(actualizada);
}

export async function deleteHabilidadController(req, res) {
  await deleteHabilidadService(req.supabase, req.params.id);
  return res.status(204).send();
}
