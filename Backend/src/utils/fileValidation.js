import { AppError } from './appError.js';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIMES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export function detectMagicMime(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // GIF87a / GIF89a
  if (buffer.length >= 6) {
    const header6 = buffer.subarray(0, 6).toString('ascii');
    if (header6 === 'GIF87a' || header6 === 'GIF89a') {
      return 'image/gif';
    }
  }

  // WebP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }

  return null;
}

export function validateImageFile(file) {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw new AppError('Debes adjuntar un archivo de imagen en el campo file', 400);
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new AppError('La imagen excede el tamaño máximo de 5 MB', 413);
  }

  const extension = ALLOWED_IMAGE_MIMES[file.mimetype];
  if (!extension) {
    throw new AppError('Formato de imagen no permitido. Usa JPEG, PNG, WebP o GIF', 400);
  }

  const detectedMime = detectMagicMime(file.buffer);
  if (detectedMime !== file.mimetype) {
    throw new AppError('El contenido del archivo no coincide con una imagen válida', 400);
  }

  return { contentType: file.mimetype, extension };
}

export function validatePdfFile(file) {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw new AppError('Debes adjuntar un archivo PDF en el campo file', 400);
  }

  if (file.size > MAX_PDF_BYTES) {
    throw new AppError('El PDF excede el tamaño máximo de 10 MB', 413);
  }

  if (file.mimetype !== 'application/pdf') {
    throw new AppError('Solo se permiten archivos en formato PDF', 400);
  }

  const detectedMime = detectMagicMime(file.buffer);
  if (detectedMime !== 'application/pdf') {
    throw new AppError('El contenido del archivo no corresponde a un PDF válido', 400);
  }

  return { contentType: 'application/pdf', extension: 'pdf' };
}
