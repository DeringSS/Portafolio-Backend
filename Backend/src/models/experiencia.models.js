import { supabase } from '../config/supabaseClient.js';

const EXPERIENCIA_SELECT =
  '*, experiencia_tecnologia(tecnologia(id, nombre, icono_url, categoria, tipo))';

export async function getExperienciasModel(tipo) {
  let query = supabase
    .from('experiencia')
    .select(EXPERIENCIA_SELECT)
    .order('orden', { ascending: true })
    .order('fecha_inicio', { ascending: false });

  if (tipo) {
    query = query.eq('tipo', tipo);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getExperienciaByIdModel(id, client = supabase) {
  const { data, error } = await client
    .from('experiencia')
    .select(EXPERIENCIA_SELECT)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createExperienciaModel(supabaseClient, datos) {
  const { data, error } = await supabaseClient
    .from('experiencia')
    .insert(datos)
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

export async function updateExperienciaModel(supabaseClient, id, cambios) {
  const { data, error } = await supabaseClient
    .from('experiencia')
    .update(cambios)
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function deleteExperienciaModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('experiencia')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getTecnologiasExistentesModel(supabaseClient, ids) {
  const { data, error } = await supabaseClient
    .from('tecnologia')
    .select('id')
    .in('id', ids);

  if (error) throw error;
  return data;
}

export async function replaceExperienciaTecnologiasModel(
  supabaseClient,
  experienciaId,
  tecnologiaIds
) {
  const { error: deleteError } = await supabaseClient
    .from('experiencia_tecnologia')
    .delete()
    .eq('experiencia_id', experienciaId);

  if (deleteError) throw deleteError;

  if (tecnologiaIds.length === 0) return [];

  const rows = tecnologiaIds.map((tecnologiaId) => ({
    experiencia_id: experienciaId,
    tecnologia_id: tecnologiaId,
  }));

  const { error: insertError } = await supabaseClient
    .from('experiencia_tecnologia')
    .insert(rows);

  if (insertError) throw insertError;
  return rows;
}
