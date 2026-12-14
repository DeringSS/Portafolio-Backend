import { supabase } from '../config/supabaseClient.js';

const PROYECTO_COLUMNS = [
  'id',
  'slug',
  'categoria',
  'cliente',
  'rol',
  'titulo',
  'descripcion_corta',
  'descripcion',
  'problema',
  'solucion',
  'resultado',
  'retos_tecnicos',
  'repo_url',
  'demo_url',
  'gif_demo_url',
  'tiempo_desarrollo',
  'tipo_equipo',
  'destacado',
  'estado',
  'orden',
  'og_image_url',
  'meta_title',
  'meta_description',
  'fecha_inicio',
  'fecha_fin',
  'created_at',
  'updated_at',
].join(', ');

const PROYECTO_SELECT = `${PROYECTO_COLUMNS}, proyecto_imagen(id, url, caption, orden), proyecto_tecnologia(tecnologia(id, nombre, icono_url, categoria, tipo))`;

export async function getProyectosPublicosModel({ destacado, categoria } = {}) {
  let query = supabase
    .from('proyecto')
    .select(PROYECTO_SELECT)
    .eq('estado', 'publicado')
    .order('orden', { ascending: true })
    .order('fecha_inicio', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (destacado !== undefined) {
    query = query.eq('destacado', destacado);
  }
  if (categoria) {
    query = query.eq('categoria', categoria);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getProyectoPublicoBySlugModel(slug) {
  const { data, error } = await supabase
    .from('proyecto')
    .select(PROYECTO_SELECT)
    .eq('slug', slug)
    .eq('estado', 'publicado')
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getProyectosAdminModel(
  supabaseClient,
  { estado, destacado, categoria } = {}
) {
  let query = supabaseClient
    .from('proyecto')
    .select(PROYECTO_SELECT)
    .order('orden', { ascending: true })
    .order('fecha_inicio', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (estado) {
    query = query.eq('estado', estado);
  }
  if (destacado !== undefined) {
    query = query.eq('destacado', destacado);
  }
  if (categoria) {
    query = query.eq('categoria', categoria);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getProyectoByIdModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('proyecto')
    .select(PROYECTO_SELECT)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function proyectoExisteModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('proyecto')
    .select('id')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createProyectoModel(supabaseClient, datos) {
  const { data, error } = await supabaseClient
    .from('proyecto')
    .insert(datos)
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

export async function updateProyectoModel(supabaseClient, id, cambios) {
  const { data, error } = await supabaseClient
    .from('proyecto')
    .update(cambios)
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function deleteProyectoModel(supabaseClient, id) {
  const { data, error } = await supabaseClient
    .from('proyecto')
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

export async function replaceProyectoTecnologiasModel(
  supabaseClient,
  proyectoId,
  tecnologiaIds
) {
  const { error: deleteError } = await supabaseClient
    .from('proyecto_tecnologia')
    .delete()
    .eq('proyecto_id', proyectoId);

  if (deleteError) throw deleteError;

  if (tecnologiaIds.length === 0) return [];

  const rows = tecnologiaIds.map((tecnologiaId) => ({
    proyecto_id: proyectoId,
    tecnologia_id: tecnologiaId,
  }));

  const { error: insertError } = await supabaseClient
    .from('proyecto_tecnologia')
    .insert(rows);

  if (insertError) throw insertError;
  return rows;
}

export async function getProyectoImagenByIdModel(supabaseClient, proyectoId, imagenId) {
  const { data, error } = await supabaseClient
    .from('proyecto_imagen')
    .select('id, proyecto_id, url')
    .eq('id', imagenId)
    .eq('proyecto_id', proyectoId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createProyectoImagenModel(supabaseClient, proyectoId, datos) {
  const { data, error } = await supabaseClient
    .from('proyecto_imagen')
    .insert({ proyecto_id: proyectoId, ...datos })
    .select('id, proyecto_id, url, caption, orden')
    .single();

  if (error) throw error;
  return data;
}

export async function updateProyectoImagenModel(
  supabaseClient,
  proyectoId,
  imagenId,
  cambios
) {
  const { data, error } = await supabaseClient
    .from('proyecto_imagen')
    .update(cambios)
    .eq('id', imagenId)
    .eq('proyecto_id', proyectoId)
    .select('id, proyecto_id, url, caption, orden')
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function deleteProyectoImagenModel(supabaseClient, proyectoId, imagenId) {
  const { data, error } = await supabaseClient
    .from('proyecto_imagen')
    .delete()
    .eq('id', imagenId)
    .eq('proyecto_id', proyectoId)
    .select('id, url')
    .maybeSingle();

  if (error) throw error;
  return data;
}
