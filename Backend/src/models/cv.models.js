import { supabase } from '../config/supabaseClient.js';

export async function getCvActivoModel() {
  const { data, error } = await supabase
    .from('cv')
    .select('*')
    .eq('activo', true)
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getCvsAdminModel(supabaseClient) {
  const { data, error } = await supabaseClient
    .from('cv')
    .select('*')
    .order('activo', { ascending: false })
    .order('fecha_subida', { ascending: false });

  if (error) throw error;
  return data;
}

export async function getCvByIdModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('cv')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function desactivarTodosCvModel(supabaseClient) {
  const { error } = await supabaseClient
    .from('cv')
    .update({ activo: false })
    .eq('activo', true);

  if (error) throw error;
  return true;
}

export async function createCvModel(supabaseClient, datos) {
  const { data, error } = await supabaseClient
    .from('cv')
    .insert(datos)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function activarCvModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('cv')
    .update({ activo: true })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function deleteCvModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('cv')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function syncPerfilCvUrlModel(supabaseClient, cvUrl) {
  const { data: perfil, error: selectError } = await supabaseClient
    .from('perfil')
    .select('id')
    .limit(1)
    .maybeSingle();

  if (selectError) throw selectError;
  if (!perfil) return null;

  const { error: updateError } = await supabaseClient
    .from('perfil')
    .update({ cv_url_activo: cvUrl })
    .eq('id', perfil.id);

  if (updateError) throw updateError;
  return true;
}
