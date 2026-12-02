import { supabase } from '../config/supabaseClient.js';

export async function createMensajePublicoModel(datos) {
  // Sin .select(): anon no tiene permiso SELECT en mensaje_contacto por RLS
  const { error } = await supabase.from('mensaje_contacto').insert({
    nombre: datos.nombre,
    email: datos.email,
    mensaje: datos.mensaje,
  });

  if (error) throw error;
  return true;
}

export async function getMensajesModel(supabaseClient, leido) {
  let query = supabaseClient
    .from('mensaje_contacto')
    .select('*')
    .order('fecha_envio', { ascending: false });

  if (leido !== undefined) {
    query = query.eq('leido', leido);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getMensajeByIdModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('mensaje_contacto')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateMensajeModel(supabaseClient, id, cambios) {
  const { data, error } = await supabaseClient
    .from('mensaje_contacto')
    .update(cambios)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function deleteMensajeModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('mensaje_contacto')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) throw error;
  return data;
}
