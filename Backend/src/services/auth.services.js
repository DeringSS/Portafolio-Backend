import { createAuthedClient } from '../config/supabaseClient.js';
import { signInModel, getUsuarioById } from '../models/auth.models.js';
import { AppError } from '../utils/appError.js';

export async function loginUsuario(email, password) {
  const { data: authData, error: authError } = await signInModel(email, password);

  if (authError || !authData?.user || !authData?.session?.access_token) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const authedClient = createAuthedClient(authData.session.access_token);
  const usuario = await getUsuarioById(authedClient, authData.user.id);

  if (!usuario || usuario.rol !== 'admin') {
    throw new AppError('Acceso denegado', 403);
  }

  return {
    user: {
      id: authData.user.id,
      email: authData.user.email,
      nombre: usuario.nombre,
      rol: usuario.rol,
    },
    session: {
      access_token: authData.session.access_token,
      refresh_token: authData.session.refresh_token,
      expires_in: authData.session.expires_in,
      expires_at: authData.session.expires_at,
      token_type: authData.session.token_type,
    },
  };
}
