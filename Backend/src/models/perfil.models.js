import { supabase } from '../config/supabaseClient.js';

export async function getPerfilModel() {
  const { data, error } = await supabase
    .from('perfil')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getPerfilIdModel(supabaseClient) {
  const { data, error } = await supabaseClient
    .from('perfil')
    .select('id, foto_url')
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updatePerfilModel(supabaseClient, id, cambios) {
  const { data, error } = await supabaseClient
    .from('perfil')
    .update(cambios)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
}
