const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 500, details = undefined) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, token, isFormData = false, signal } = {}
) {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
          ? body
          : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('No se pudo conectar con el servidor. Intenta de nuevo.', 0);
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    throw new ApiError(
      data?.error || `Error inesperado (HTTP ${response.status})`,
      response.status,
      data?.details
    );
  }

  return data;
}

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export function getPerfil(signal) {
  return apiRequest('/perfil', { signal });
}

export function getCvActivo(signal) {
  return apiRequest('/cv/activo', { signal });
}

export function getProyectos(params = {}, signal) {
  return apiRequest(`/proyecto${buildQuery(params)}`, { signal });
}

export function getProyectoBySlug(slug, signal) {
  return apiRequest(`/proyecto/${encodeURIComponent(slug)}`, { signal });
}

export function getTecnologias(filters, signal) {
  const params = typeof filters === 'string' ? { categoria: filters } : filters || {};
  return apiRequest(`/tecnologia${buildQuery(params)}`, { signal });
}

export function getExperiencias(tipo, signal) {
  return apiRequest(`/experiencia${buildQuery({ tipo })}`, { signal });
}

export function getHabilidades(filters, signal) {
  const params = typeof filters === 'string' ? { categoria: filters } : filters || {};
  return apiRequest(`/habilidad${buildQuery(params)}`, { signal });
}

export function getEducaciones(tipo, signal) {
  return apiRequest(`/educacion${buildQuery({ tipo })}`, { signal });
}

export function enviarMensaje(payload) {
  return apiRequest('/mensaje', { method: 'POST', body: payload });
}

// === Auth & Admin ===

export function loginAdmin(email, password) {
  return apiRequest('/auth/login', { method: 'POST', body: { email, password } });
}

export function getAuthMe(token) {
  return apiRequest('/auth/me', { token });
}

export function getAdminResumen(token, signal) {
  return apiRequest('/admin/resumen', { token, signal });
}

export function updatePerfil(token, payload) {
  return apiRequest('/perfil', { method: 'PUT', token, body: payload });
}

export function createTecnologia(token, payload) {
  return apiRequest('/tecnologia', { method: 'POST', token, body: payload });
}

export function updateTecnologia(token, id, payload) {
  return apiRequest(`/tecnologia/${id}`, { method: 'PUT', token, body: payload });
}

export function deleteTecnologia(token, id) {
  return apiRequest(`/tecnologia/${id}`, { method: 'DELETE', token });
}

export function createEducacion(token, payload) {
  return apiRequest('/educacion', { method: 'POST', token, body: payload });
}

export function updateEducacion(token, id, payload) {
  return apiRequest(`/educacion/${id}`, { method: 'PUT', token, body: payload });
}

export function deleteEducacion(token, id) {
  return apiRequest(`/educacion/${id}`, { method: 'DELETE', token });
}

export function createExperiencia(token, payload) {
  return apiRequest('/experiencia', { method: 'POST', token, body: payload });
}

export function updateExperiencia(token, id, payload) {
  return apiRequest(`/experiencia/${id}`, { method: 'PUT', token, body: payload });
}

export function deleteExperiencia(token, id) {
  return apiRequest(`/experiencia/${id}`, { method: 'DELETE', token });
}

export function createHabilidad(token, payload) {
  return apiRequest('/habilidad', { method: 'POST', token, body: payload });
}

export function updateHabilidad(token, id, payload) {
  return apiRequest(`/habilidad/${id}`, { method: 'PUT', token, body: payload });
}

export function deleteHabilidad(token, id) {
  return apiRequest(`/habilidad/${id}`, { method: 'DELETE', token });
}

export function getProyectosAdmin(token, params = {}, signal) {
  return apiRequest(`/proyecto/admin${buildQuery(params)}`, { token, signal });
}

export function getProyectoAdminById(token, id, signal) {
  return apiRequest(`/proyecto/admin/${id}`, { token, signal });
}

export function createProyecto(token, payload) {
  return apiRequest('/proyecto', { method: 'POST', token, body: payload });
}

export function updateProyecto(token, id, payload) {
  return apiRequest(`/proyecto/${id}`, { method: 'PUT', token, body: payload });
}

export function deleteProyecto(token, id) {
  return apiRequest(`/proyecto/${id}`, { method: 'DELETE', token });
}

export function createProyectoImagen(token, proyectoId, payload) {
  return apiRequest(`/proyecto/${proyectoId}/imagenes`, {
    method: 'POST',
    token,
    body: payload,
  });
}

export function updateProyectoImagen(token, proyectoId, imagenId, payload) {
  return apiRequest(`/proyecto/${proyectoId}/imagenes/${imagenId}`, {
    method: 'PUT',
    token,
    body: payload,
  });
}

export function deleteProyectoImagen(token, proyectoId, imagenId) {
  return apiRequest(`/proyecto/${proyectoId}/imagenes/${imagenId}`, {
    method: 'DELETE',
    token,
  });
}

export function getCvsAdmin(token, signal) {
  return apiRequest('/cv', { token, signal });
}

export function createCv(token, payload) {
  return apiRequest('/cv', { method: 'POST', token, body: payload });
}

export function activarCv(token, id) {
  return apiRequest(`/cv/${id}/activar`, { method: 'PATCH', token });
}

export function deleteCv(token, id) {
  return apiRequest(`/cv/${id}`, { method: 'DELETE', token });
}

export function getMensajesAdmin(token, leido, signal) {
  return apiRequest(`/mensaje${buildQuery({ leido })}`, { token, signal });
}

export function updateMensajeAdmin(token, id, payload) {
  return apiRequest(`/mensaje/${id}`, { method: 'PATCH', token, body: payload });
}

export function deleteMensajeAdmin(token, id) {
  return apiRequest(`/mensaje/${id}`, { method: 'DELETE', token });
}

export function uploadImagen(token, file, carpeta = 'general') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('carpeta', carpeta);
  return apiRequest(`/upload/imagen${buildQuery({ carpeta })}`, {
    method: 'POST',
    token,
    body: formData,
    isFormData: true,
  });
}

export function uploadCvPdf(token, file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest('/upload/cv', {
    method: 'POST',
    token,
    body: formData,
    isFormData: true,
  });
}
