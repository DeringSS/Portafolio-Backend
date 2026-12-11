import { supabase } from '../config/supabaseClient.js';

export async function getHabilidadesModel(filtros = {}) {
  const { categoria, tipo } =
    typeof filtros === 'string' ? { categoria: filtros } : filtros || {};

  let query = supabase
    .from('habilidad')
    .select('*')
    .order('orden', { ascending: true })
    .order('nombre', { ascending: true });

  if (categoria) {
    query = query.eq('categoria', categoria);
  }
  if (tipo) {
    query = query.eq('tipo', tipo);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getHabilidadByIdModel(id, client = supabase) {
  const { data, error } = await client
    .from('habilidad')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createHabilidadModel(supabaseClient, datos) {
  const { data, error } = await supabaseClient
    .from('habilidad')
    .insert(datos)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateHabilidadModel(supabaseClient, id, cambios) {
  const { data, error } = await supabaseClient
    .from('habilidad')
    .update(cambios)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function deleteHabilidadModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('habilidad')
    .delete()
    .eq('id', id)
    .select('id, icono_url')
    .maybeSingle();

  if (error) throw error;
  return data;
}
