import { supabase } from '../config/supabaseClient.js';

export async function getTecnologiasModel(filtros = {}) {
  const { categoria, tipo } =
    typeof filtros === 'string' ? { categoria: filtros } : filtros || {};

  let query = supabase
    .from('tecnologia')
    .select('*')
    .order('categoria', { ascending: true })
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

export async function getTecnologiaByIdModel(id, client = supabase) {
  const { data, error } = await client
    .from('tecnologia')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createTecnologiaModel(supabaseClient, datos) {
  const { data, error } = await supabaseClient
    .from('tecnologia')
    .insert(datos)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateTecnologiaModel(supabaseClient, id, cambios) {
  const { data, error } = await supabaseClient
    .from('tecnologia')
    .update(cambios)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function deleteTecnologiaModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('tecnologia')
    .delete()
    .eq('id', id)
    .select('id, icono_url')
    .maybeSingle();

  if (error) throw error;
  return data;
}
