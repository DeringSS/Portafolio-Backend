import {
  getExperienciasService,
  getExperienciaByIdService,
  createExperienciaService,
  updateExperienciaService,
  deleteExperienciaService,
} from '../services/experiencia.services.js';

export async function getExperienciasController(req, res) {
  const tipo = req.validated?.query?.tipo;
  const experiencias = await getExperienciasService(tipo);
  return res.status(200).json(experiencias);
}

export async function getExperienciaByIdController(req, res) {
  const experiencia = await getExperienciaByIdService(req.params.id);
  return res.status(200).json(experiencia);
}

export async function createExperienciaController(req, res) {
  const nueva = await createExperienciaService(req.supabase, req.body);
  return res.status(201).json(nueva);
}

export async function updateExperienciaController(req, res) {
  const actualizada = await updateExperienciaService(req.supabase, req.params.id, req.body);
  return res.status(200).json(actualizada);
}

export async function deleteExperienciaController(req, res) {
  await deleteExperienciaService(req.supabase, req.params.id);
  return res.status(204).send();
}
