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
  getProyectoImagenByIdModel,
  createProyectoImagenModel,
  updateProyectoImagenModel,
  deleteProyectoImagenModel,
} from '../models/proyecto.models.js';
import { BUCKET_IMAGES, cleanupReplacedUrl, cleanupStorageUrls } from './upload.services.js';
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

  let actual = null;
  if (
    cambios.fecha_inicio !== undefined ||
    cambios.fecha_fin !== undefined ||
    cambios.og_image_url !== undefined ||
    cambios.gif_demo_url !== undefined
  ) {
    actual = await getProyectoByIdModel(supabaseClient, id);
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

  if (actual && (cambios.og_image_url !== undefined || cambios.gif_demo_url !== undefined)) {
    const nextOg =
      cambios.og_image_url !== undefined ? cambios.og_image_url : actual.og_image_url;
    const nextGif =
      cambios.gif_demo_url !== undefined ? cambios.gif_demo_url : actual.gif_demo_url;
    const activeUrls = new Set(
      [nextOg, nextGif, ...(actual.proyecto_imagen || []).map((img) => img.url)].filter(Boolean)
    );

    const urlsToRemove = [];
    if (cambios.og_image_url !== undefined && actual.og_image_url && !activeUrls.has(actual.og_image_url)) {
      urlsToRemove.push(actual.og_image_url);
    }
    if (cambios.gif_demo_url !== undefined && actual.gif_demo_url && !activeUrls.has(actual.gif_demo_url)) {
      urlsToRemove.push(actual.gif_demo_url);
    }
    await cleanupStorageUrls(supabaseClient, BUCKET_IMAGES, urlsToRemove);
  }

  const completo = await getProyectoByIdModel(supabaseClient, id);
  return normalizarProyecto(completo);
}

export async function deleteProyectoService(supabaseClient, id) {
  const actual = await getProyectoByIdModel(supabaseClient, id);
  if (!actual) {
    throw new AppError('Proyecto no encontrado', 404);
  }

  const eliminado = await deleteProyectoModel(supabaseClient, id);
  if (!eliminado) {
    throw new AppError('Proyecto no encontrado', 404);
  }

  const urlsToRemove = [
    actual.og_image_url,
    actual.gif_demo_url,
    ...(actual.proyecto_imagen || []).map((img) => img.url),
  ];
  await cleanupStorageUrls(supabaseClient, BUCKET_IMAGES, urlsToRemove);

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
  const anterior =
    cambios.url !== undefined
      ? await getProyectoImagenByIdModel(supabaseClient, proyectoId, imagenId)
      : null;

  const actualizada = await updateProyectoImagenModel(
    supabaseClient,
    proyectoId,
    imagenId,
    cambios
  );
  if (!actualizada) {
    throw new AppError('Imagen no encontrada para este proyecto', 404);
  }

  if (cambios.url !== undefined) {
    await cleanupReplacedUrl(supabaseClient, BUCKET_IMAGES, anterior?.url, actualizada.url);
  }

  return actualizada;
}

export async function deleteProyectoImagenService(supabaseClient, proyectoId, imagenId) {
  const eliminada = await deleteProyectoImagenModel(supabaseClient, proyectoId, imagenId);
  if (!eliminada) {
    throw new AppError('Imagen no encontrada para este proyecto', 404);
  }

  await cleanupStorageUrls(supabaseClient, BUCKET_IMAGES, [eliminada.url]);
  return true;
}
