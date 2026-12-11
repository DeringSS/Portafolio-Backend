import { supabase } from '../config/supabaseClient.js';

export async function getEducacionesModel(tipo) {
  let query = supabase
    .from('educacion_certificacion')
    .select('*')
    .order('orden', { ascending: true })
    .order('fecha_inicio', { ascending: false, nullsFirst: false });

  if (tipo) {
    query = query.eq('tipo', tipo);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getEducacionByIdModel(id, client = supabase) {
  const { data, error } = await client
    .from('educacion_certificacion')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createEducacionModel(supabaseClient, datos) {
  const { data, error } = await supabaseClient
    .from('educacion_certificacion')
    .insert(datos)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateEducacionModel(supabaseClient, id, cambios) {
  const { data, error } = await supabaseClient
    .from('educacion_certificacion')
    .update(cambios)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function deleteEducacionModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('educacion_certificacion')
    .delete()
    .eq('id', id)
    .select('id, logo_url')
    .maybeSingle();

  if (error) throw error;
  return data;
}
