import {
  getTecnologiasService,
  getTecnologiaByIdService,
  createTecnologiaService,
  updateTecnologiaService,
  deleteTecnologiaService,
} from '../services/tecnologia.services.js';

export async function getTecnologiasController(req, res) {
  const { categoria, tipo } = req.validated?.query || {};
  const tecnologias = await getTecnologiasService({ categoria, tipo });
  return res.status(200).json(tecnologias);
}

export async function getTecnologiaByIdController(req, res) {
  const tecnologia = await getTecnologiaByIdService(req.params.id);
  return res.status(200).json(tecnologia);
}

export async function createTecnologiaController(req, res) {
  const nueva = await createTecnologiaService(req.supabase, req.body);
  return res.status(201).json(nueva);
}

export async function updateTecnologiaController(req, res) {
  const actualizada = await updateTecnologiaService(req.supabase, req.params.id, req.body);
  return res.status(200).json(actualizada);
}

export async function deleteTecnologiaController(req, res) {
  await deleteTecnologiaService(req.supabase, req.params.id);
  return res.status(204).send();
}
