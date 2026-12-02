import { createAnonClient } from '../config/supabaseClient.js';

export async function signInModel(email, password) {
  const client = createAnonClient();
  return await client.auth.signInWithPassword({ email, password });
}

export async function getUsuarioById(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('usuarios')
    .select('id, nombre, rol')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}
