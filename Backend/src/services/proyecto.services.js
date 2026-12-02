import {
  getProyectosPublicosModel,
  getProyectoPublicoBySlugModel,
  getProyectosAdminModel,
  getProyectoByIdModel,
  proyectoExisteModel,
  createProyectoModel,
  updateProyectoModel,
  deleteProyectoModel,
  getTecnologiasExistentesModel,
  replaceProyectoTecnologiasModel,
  createProyectoImagenModel,
  updateProyectoImagenModel,
  deleteProyectoImagenModel,
} from '../models/proyecto.models.js';
import { AppError } from '../utils/appError.js';

function normalizarProyecto(row) {
  const { proyecto_imagen, proyecto_tecnologia, ...resto } = row;

  const imagenes = [...(proyecto_imagen || [])].sort(
    (a, b) => (a.orden ?? 0) - (b.orden ?? 0)
  );
  const tecnologias = (proyecto_tecnologia || [])
    .map((rel) => rel.tecnologia)
    .filter(Boolean);

  return {
    ...resto,
    imagenes,
    tecnologias,
  };
}

async function validarTecnologiasExisten(supabaseClient, tecnologiaIds) {
  const unicos = [...new Set(tecnologiaIds)];
  if (unicos.length === 0) return unicos;

  const encontradas = await getTecnologiasExistentesModel(supabaseClient, unicos);
  if (encontradas.length !== unicos.length) {
    throw new AppError('Una o más tecnologías no existen', 400);
  }

  return unicos;
}

export async function getProyectosPublicosService(filtros) {
  const proyectos = await getProyectosPublicosModel(filtros);
  return proyectos.map(normalizarProyecto);
}

export async function getProyectoPublicoBySlugService(slug) {
  const proyecto = await getProyectoPublicoBySlugModel(slug);
  if (!proyecto) {
    throw new AppError('Proyecto no encontrado', 404);
  }
  return normalizarProyecto(proyecto);
}

export async function getProyectosAdminService(supabaseClient, filtros) {
  const proyectos = await getProyectosAdminModel(supabaseClient, filtros);
  return proyectos.map(normalizarProyecto);
}

export async function getProyectoAdminByIdService(supabaseClient, id) {
  const proyecto = await getProyectoByIdModel(supabaseClient, id);
  if (!proyecto) {
    throw new AppError('Proyecto no encontrado', 404);
  }
  return normalizarProyecto(proyecto);
}

export async function createProyectoService(supabaseClient, payload) {
  const { tecnologia_ids, ...datos } = payload;

  const idsValidados =
    tecnologia_ids !== undefined
      ? await validarTecnologiasExisten(supabaseClient, tecnologia_ids)
      : undefined;

  const creado = await createProyectoModel(supabaseClient, datos);

  if (idsValidados && idsValidados.length > 0) {
    await replaceProyectoTecnologiasModel(supabaseClient, creado.id, idsValidados);
  }

  const completo = await getProyectoByIdModel(supabaseClient, creado.id);
  return normalizarProyecto(completo);
}

export async function updateProyectoService(supabaseClient, id, payload) {
  const { tecnologia_ids, ...cambios } = payload;

  const idsValidados =
    tecnologia_ids !== undefined
      ? await validarTecnologiasExisten(supabaseClient, tecnologia_ids)
      : undefined;

  if (cambios.fecha_inicio !== undefined || cambios.fecha_fin !== undefined) {
    const actual = await getProyectoByIdModel(supabaseClient, id);
    if (!actual) {
      throw new AppError('Proyecto no encontrado', 404);
    }
    const inicio =
      cambios.fecha_inicio !== undefined ? cambios.fecha_inicio : actual.fecha_inicio;
    const fin = cambios.fecha_fin !== undefined ? cambios.fecha_fin : actual.fecha_fin;
    if (inicio && fin && fin < inicio) {
      throw new AppError('fecha_fin no puede ser anterior a fecha_inicio', 400);
    }
  }

  if (Object.keys(cambios).length > 0) {
    const actualizado = await updateProyectoModel(supabaseClient, id, cambios);
    if (!actualizado) {
      throw new AppError('Proyecto no encontrado', 404);
    }
  } else {
    const existente = await proyectoExisteModel(supabaseClient, id);
    if (!existente) {
      throw new AppError('Proyecto no encontrado', 404);
    }
  }

  if (idsValidados !== undefined) {
    await replaceProyectoTecnologiasModel(supabaseClient, id, idsValidados);
  }

  const completo = await getProyectoByIdModel(supabaseClient, id);
  return normalizarProyecto(completo);
}

export async function deleteProyectoService(supabaseClient, id) {
  const eliminado = await deleteProyectoModel(supabaseClient, id);
  if (!eliminado) {
    throw new AppError('Proyecto no encontrado', 404);
  }
  return true;
}

export async function createProyectoImagenService(supabaseClient, proyectoId, datos) {
  const proyecto = await proyectoExisteModel(supabaseClient, proyectoId);
  if (!proyecto) {
    throw new AppError('Proyecto no encontrado', 404);
  }

  return await createProyectoImagenModel(supabaseClient, proyectoId, datos);
}

export async function updateProyectoImagenService(
  supabaseClient,
  proyectoId,
  imagenId,
  cambios
) {
  const actualizada = await updateProyectoImagenModel(
    supabaseClient,
    proyectoId,
    imagenId,
    cambios
  );
  if (!actualizada) {
    throw new AppError('Imagen no encontrada para este proyecto', 404);
  }
  return actualizada;
}

export async function deleteProyectoImagenService(supabaseClient, proyectoId, imagenId) {
  const eliminada = await deleteProyectoImagenModel(supabaseClient, proyectoId, imagenId);
  if (!eliminada) {
    throw new AppError('Imagen no encontrada para este proyecto', 404);
  }
  return true;
}
