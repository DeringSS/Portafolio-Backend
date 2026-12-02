import { AppError } from '../utils/appError.js';

function formatIssues(issues) {
  return issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}

export function validate({ body, params, query } = {}) {
  return (req, _res, next) => {
    req.validated = req.validated || {};

    if (params) {
      const result = params.safeParse(req.params ?? {});
      if (!result.success) {
        return next(
          new AppError('Parámetros de ruta inválidos', 400, formatIssues(result.error.issues))
        );
      }
      req.validated.params = result.data;
    }

    if (query) {
      const result = query.safeParse(req.query ?? {});
      if (!result.success) {
        return next(
          new AppError('Parámetros de consulta inválidos', 400, formatIssues(result.error.issues))
        );
      }
      req.validated.query = result.data;
    }

    if (body) {
      const result = body.safeParse(req.body ?? {});
      if (!result.success) {
        return next(
          new AppError('Datos de entrada inválidos', 400, formatIssues(result.error.issues))
        );
      }
      req.body = result.data;
      req.validated.body = result.data;
    }

    return next();
  };
}
