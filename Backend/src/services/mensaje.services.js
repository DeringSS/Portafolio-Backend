import {
  createMensajePublicoModel,
  getMensajesModel,
  getMensajeByIdModel,
  updateMensajeModel,
  deleteMensajeModel,
} from '../models/mensaje.models.js';
import { notifyNewContactMessage } from './notification.services.js';
import { AppError } from '../utils/appError.js';

const MENSAJE_CONFIRMACION = 'Mensaje enviado correctamente';

export async function createMensajePublicoService(payload) {
  // Honeypot: si un bot rellena el campo oculto, respondemos 201 sin guardar
  if (payload.website && payload.website.trim().length > 0) {
    return { message: MENSAJE_CONFIRMACION };
  }

  await createMensajePublicoModel({
    nombre: payload.nombre,
    email: payload.email,
    mensaje: payload.mensaje,
  });

  await notifyNewContactMessage({
    nombre: payload.nombre,
    email: payload.email,
    mensaje: payload.mensaje,
  });

  return { message: MENSAJE_CONFIRMACION };
}

export async function getMensajesService(supabaseClient, leido) {
  return await getMensajesModel(supabaseClient, leido);
}

export async function getMensajeByIdService(supabaseClient, id) {
  const mensaje = await getMensajeByIdModel(supabaseClient, id);
  if (!mensaje) {
    throw new AppError('Mensaje no encontrado', 404);
  }
  return mensaje;
}

export async function updateMensajeService(supabaseClient, id, cambios) {
  const actualizado = await updateMensajeModel(supabaseClient, id, cambios);
  if (!actualizado) {
    throw new AppError('Mensaje no encontrado', 404);
  }
  return actualizado;
}

export async function deleteMensajeService(supabaseClient, id) {
  const eliminado = await deleteMensajeModel(supabaseClient, id);
  if (!eliminado) {
    throw new AppError('Mensaje no encontrado', 404);
  }
  return true;
}
