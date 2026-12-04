import {
  getCvActivoService,
  getCvsAdminService,
  createCvService,
  activarCvService,
  deleteCvService,
} from '../services/cv.services.js';

export async function getCvActivoController(_req, res) {
  const cv = await getCvActivoService();
  return res.status(200).json(cv);
}

export async function getCvsAdminController(req, res) {
  const lista = await getCvsAdminService(req.supabase);
  return res.status(200).json(lista);
}

export async function createCvController(req, res) {
  const creado = await createCvService(req.supabase, req.body);
  return res.status(201).json(creado);
}

export async function activarCvController(req, res) {
  const activado = await activarCvService(req.supabase, req.params.id);
  return res.status(200).json(activado);
}

export async function deleteCvController(req, res) {
  await deleteCvService(req.supabase, req.params.id);
  return res.status(204).send();
}
