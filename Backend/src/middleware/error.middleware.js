import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';

const PG_ERROR_MAP = {
  PGRST116: { status: 404, message: 'Recurso no encontrado' },
  23505: { status: 409, message: 'Ya existe un registro con ese valor único' },
  23503: { status: 400, message: 'Referencia inválida a un recurso relacionado' },
  '22P02': { status: 400, message: 'Formato de parámetro o dato inválido' },
  23514: { status: 400, message: 'Los datos no cumplen las restricciones requeridas' },
  23502: { status: 400, message: 'Los datos no cumplen las restricciones requeridas' },
  42501: { status: 403, message: 'No tienes permisos para realizar esta acción' },
};

export function notFoundHandler(req, res) {
  return res.status(404).json({ error: 'Ruta no encontrada' });
}

export function errorHandler(err, req, res, _next) {
  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' });
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'El cuerpo de la petición excede el límite permitido' });
  }

  if (err?.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'El archivo excede el tamaño máximo permitido' });
    }
    return res.status(400).json({ error: 'Error al procesar el archivo subido' });
  }

  if (err?.message === 'CORS_NOT_ALLOWED') {
    return res.status(403).json({ error: 'Origen no permitido por CORS' });
  }

  if (err instanceof AppError || err?.isOperational) {
    return res.status(err.status || 500).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.name === 'ZodError') {
    const details = err.issues?.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    return res.status(400).json({
      error: 'Datos de entrada inválidos',
      ...(details ? { details } : {}),
    });
  }

  if (err?.code && PG_ERROR_MAP[err.code]) {
    const mapped = PG_ERROR_MAP[err.code];
    return res.status(mapped.status).json({ error: mapped.message });
  }

  if (env.nodeEnv !== 'production') {
    console.error('[Error no controlado]', err);
  } else {
    console.error('[Error interno]', err?.code || err?.name || 'UnknownError');
  }

  return res.status(500).json({ error: 'Error interno del servidor' });
}
