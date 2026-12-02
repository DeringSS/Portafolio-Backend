import { supabase, createAuthedClient } from '../config/supabaseClient.js';
import { getUsuarioById } from '../models/auth.models.js';
import { AppError } from '../utils/appError.js';

export async function requireAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  const match = /^Bearer\s+(\S+)$/i.exec(authHeader || '');

  if (!match) {
    throw new AppError('Token no proporcionado', 401);
  }

  const token = match[1];
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data?.user) {
    throw new AppError('Token inválido o expirado', 401);
  }

  const authedClient = createAuthedClient(token);
  const usuario = await getUsuarioById(authedClient, data.user.id);

  if (!usuario || usuario.rol !== 'admin') {
    throw new AppError('Acceso denegado', 403);
  }

  req.user = {
    id: data.user.id,
    email: data.user.email,
    nombre: usuario.nombre,
    rol: usuario.rol,
  };
  req.supabase = authedClient;

  return next();
}
