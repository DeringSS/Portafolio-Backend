import {
  getExperienciasModel,
  getExperienciaByIdModel,
  createExperienciaModel,
  updateExperienciaModel,
  deleteExperienciaModel,
  getTecnologiasExistentesModel,
  replaceExperienciaTecnologiasModel,
} from '../models/experiencia.models.js';
import { AppError } from '../utils/appError.js';

function normalizarExperiencia(row) {
  const { experiencia_tecnologia, ...resto } = row;
  return {
    ...resto,
    tecnologias: (experiencia_tecnologia || [])
      .map((rel) => rel.tecnologia)
      .filter(Boolean),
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

export async function getExperienciasService(tipo) {
  const experiencias = await getExperienciasModel(tipo);
  return experiencias.map(normalizarExperiencia);
}

export async function getExperienciaByIdService(id) {
  const experiencia = await getExperienciaByIdModel(id);
  if (!experiencia) {
    throw new AppError('Experiencia no encontrada', 404);
  }
  return normalizarExperiencia(experiencia);
}

export async function createExperienciaService(supabaseClient, payload) {
  const { tecnologia_ids, ...datos } = payload;

  const idsValidados =
    tecnologia_ids !== undefined
      ? await validarTecnologiasExisten(supabaseClient, tecnologia_ids)
      : undefined;

  const creada = await createExperienciaModel(supabaseClient, datos);

  if (idsValidados && idsValidados.length > 0) {
    await replaceExperienciaTecnologiasModel(supabaseClient, creada.id, idsValidados);
  }

  const completa = await getExperienciaByIdModel(creada.id, supabaseClient);
  return normalizarExperiencia(completa);
}

export async function updateExperienciaService(supabaseClient, id, payload) {
  const { tecnologia_ids, ...cambios } = payload;

  const idsValidados =
    tecnologia_ids !== undefined
      ? await validarTecnologiasExisten(supabaseClient, tecnologia_ids)
      : undefined;

  if (cambios.fecha_inicio !== undefined || cambios.fecha_fin !== undefined) {
    const actual = await getExperienciaByIdModel(id, supabaseClient);
    if (!actual) {
      throw new AppError('Experiencia no encontrada', 404);
    }
    const inicio =
      cambios.fecha_inicio !== undefined ? cambios.fecha_inicio : actual.fecha_inicio;
    const fin = cambios.fecha_fin !== undefined ? cambios.fecha_fin : actual.fecha_fin;
    if (inicio && fin && fin < inicio) {
      throw new AppError('fecha_fin no puede ser anterior a fecha_inicio', 400);
    }
  }

  if (Object.keys(cambios).length > 0) {
    const actualizada = await updateExperienciaModel(supabaseClient, id, cambios);
    if (!actualizada) {
      throw new AppError('Experiencia no encontrada', 404);
    }
  } else {
    const existente = await getExperienciaByIdModel(id, supabaseClient);
    if (!existente) {
      throw new AppError('Experiencia no encontrada', 404);
    }
  }

  if (idsValidados !== undefined) {
    await replaceExperienciaTecnologiasModel(supabaseClient, id, idsValidados);
  }

  const completa = await getExperienciaByIdModel(id, supabaseClient);
  return normalizarExperiencia(completa);
}

export async function deleteExperienciaService(supabaseClient, id) {
  const eliminada = await deleteExperienciaModel(supabaseClient, id);
  if (!eliminada) {
    throw new AppError('Experiencia no encontrada', 404);
  }
  return true;
}
