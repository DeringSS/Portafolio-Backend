import {
  getProyectosPublicosService,
  getProyectoPublicoBySlugService,
  getProyectosAdminService,
  getProyectoAdminByIdService,
  createProyectoService,
  updateProyectoService,
  deleteProyectoService,
  createProyectoImagenService,
  updateProyectoImagenService,
  deleteProyectoImagenService,
} from '../services/proyecto.services.js';

export async function getProyectosPublicosController(req, res) {
  const filtros = req.validated?.query || {};
  const proyectos = await getProyectosPublicosService(filtros);
  return res.status(200).json(proyectos);
}

export async function getProyectoPublicoBySlugController(req, res) {
  const proyecto = await getProyectoPublicoBySlugService(req.params.slug);
  return res.status(200).json(proyecto);
}

export async function getProyectosAdminController(req, res) {
  const filtros = req.validated?.query || {};
  const proyectos = await getProyectosAdminService(req.supabase, filtros);
  return res.status(200).json(proyectos);
}

export async function getProyectoAdminByIdController(req, res) {
  const proyecto = await getProyectoAdminByIdService(req.supabase, req.params.id);
  return res.status(200).json(proyecto);
}

export async function createProyectoController(req, res) {
  const nuevo = await createProyectoService(req.supabase, req.body);
  return res.status(201).json(nuevo);
}

export async function updateProyectoController(req, res) {
  const actualizado = await updateProyectoService(req.supabase, req.params.id, req.body);
  return res.status(200).json(actualizado);
}

export async function deleteProyectoController(req, res) {
  await deleteProyectoService(req.supabase, req.params.id);
  return res.status(204).send();
}

export async function createProyectoImagenController(req, res) {
  const imagen = await createProyectoImagenService(req.supabase, req.params.id, req.body);
  return res.status(201).json(imagen);
}

export async function updateProyectoImagenController(req, res) {
  const imagen = await updateProyectoImagenService(
    req.supabase,
    req.params.id,
    req.params.imagenId,
    req.body
  );
  return res.status(200).json(imagen);
}

export async function deleteProyectoImagenController(req, res) {
  await deleteProyectoImagenService(req.supabase, req.params.id, req.params.imagenId);
  return res.status(204).send();
}
