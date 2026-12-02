import {
  createMensajePublicoService,
  getMensajesService,
  getMensajeByIdService,
  updateMensajeService,
  deleteMensajeService,
} from '../services/mensaje.services.js';

export async function createMensajePublicoController(req, res) {
  const resultado = await createMensajePublicoService(req.body);
  return res.status(201).json(resultado);
}

export async function getMensajesController(req, res) {
  const leido = req.validated?.query?.leido;
  const mensajes = await getMensajesService(req.supabase, leido);
  return res.status(200).json(mensajes);
}

export async function getMensajeByIdController(req, res) {
  const mensaje = await getMensajeByIdService(req.supabase, req.params.id);
  return res.status(200).json(mensaje);
}

export async function updateMensajeController(req, res) {
  const actualizado = await updateMensajeService(req.supabase, req.params.id, req.body);
  return res.status(200).json(actualizado);
}

export async function deleteMensajeController(req, res) {
  await deleteMensajeService(req.supabase, req.params.id);
  return res.status(204).send();
}
