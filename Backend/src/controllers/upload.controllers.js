import { uploadImagenService, uploadCvService } from '../services/upload.services.js';

export async function uploadImagenController(req, res) {
  const carpeta = req.body?.carpeta || req.query?.carpeta || 'general';
  const resultado = await uploadImagenService(req.supabase, req.file, carpeta);
  return res.status(201).json(resultado);
}

export async function uploadCvController(req, res) {
  const resultado = await uploadCvService(req.supabase, req.file);
  return res.status(201).json(resultado);
}
