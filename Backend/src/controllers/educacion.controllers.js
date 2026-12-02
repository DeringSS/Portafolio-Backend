import {
  getEducacionesService,
  getEducacionByIdService,
  createEducacionService,
  updateEducacionService,
  deleteEducacionService,
} from '../services/educacion.services.js';

export async function getEducacionesController(req, res) {
  const tipo = req.validated?.query?.tipo;
  const educaciones = await getEducacionesService(tipo);
  return res.status(200).json(educaciones);
}

export async function getEducacionByIdController(req, res) {
  const educacion = await getEducacionByIdService(req.params.id);
  return res.status(200).json(educacion);
}

export async function createEducacionController(req, res) {
  const nuevo = await createEducacionService(req.supabase, req.body);
  return res.status(201).json(nuevo);
}

export async function updateEducacionController(req, res) {
  const actualizado = await updateEducacionService(req.supabase, req.params.id, req.body);
  return res.status(200).json(actualizado);
}

export async function deleteEducacionController(req, res) {
  await deleteEducacionService(req.supabase, req.params.id);
  return res.status(204).send();
}
