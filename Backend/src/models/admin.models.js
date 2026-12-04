async function countRows(supabaseClient, table, filters = []) {
  let query = supabaseClient.from(table).select('id', { count: 'exact', head: true });
  for (const [col, val] of filters) {
    query = query.eq(col, val);
  }
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

export async function getResumenAdminModel(supabaseClient) {
  const [
    proyectosPublicados,
    proyectosBorrador,
    mensajesNoLeidos,
    mensajesTotal,
    totalTecnologias,
    totalHabilidades,
    totalExperiencias,
    totalEducacion,
    cvActivos,
  ] = await Promise.all([
    countRows(supabaseClient, 'proyecto', [['estado', 'publicado']]),
    countRows(supabaseClient, 'proyecto', [['estado', 'borrador']]),
    countRows(supabaseClient, 'mensaje_contacto', [['leido', false]]),
    countRows(supabaseClient, 'mensaje_contacto'),
    countRows(supabaseClient, 'tecnologia'),
    countRows(supabaseClient, 'habilidad'),
    countRows(supabaseClient, 'experiencia'),
    countRows(supabaseClient, 'educacion_certificacion'),
    countRows(supabaseClient, 'cv', [['activo', true]]),
  ]);

  return {
    proyectos_publicados: proyectosPublicados,
    proyectos_borrador: proyectosBorrador,
    mensajes_no_leidos: mensajesNoLeidos,
    mensajes_total: mensajesTotal,
    total_tecnologias: totalTecnologias,
    total_habilidades: totalHabilidades,
    total_experiencias: totalExperiencias,
    total_educacion: totalEducacion,
    tiene_cv_activo: cvActivos > 0,
  };
}
