import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

const STATELESS_AUTH_OPTIONS = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};

// Cliente anónimo sin estado: exclusivo para lecturas públicas y verificar tokens (auth.getUser)
export const supabase = createClient(
  env.supabaseUrl,
  env.supabaseAnonKey,
  STATELESS_AUTH_OPTIONS
);

// Cliente anónimo efímero para operaciones de auth (signInWithPassword) sin contaminar el singleton global
export function createAnonClient() {
  return createClient(
    env.supabaseUrl,
    env.supabaseAnonKey,
    STATELESS_AUTH_OPTIONS
  );
}

// Cliente autenticado como un usuario específico: para operaciones que deben respetar RLS
export function createAuthedClient(accessToken) {
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    ...STATELESS_AUTH_OPTIONS,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

export async function testConnection() {
  const response = await fetch(`${env.supabaseUrl}/auth/v1/health`, {
    method: 'GET',
    headers: { apikey: env.supabaseAnonKey },
  });

  if (!response.ok) {
    throw new Error(`No se pudo conectar a la base de datos: HTTP ${response.status}`);
  }

  return true;
}
