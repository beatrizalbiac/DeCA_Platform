// Errores y gestor de errores comunes. Formato: { error, message, details? }
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(status, error, message, details) {
    super(message);
    this.status = status;
    this.error = error;
    this.details = details;
  }
}

export const badRequest = (message, details) =>
  new AppError(400, 'VALIDATION_ERROR', message, details);
export const unauthorized = (message = 'No autenticado') =>
  new AppError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'Acceso denegado') => new AppError(403, 'FORBIDDEN', message);
export const notFound = (message = 'Recurso no encontrado') =>
  new AppError(404, 'NOT_FOUND', message);
export const conflict = (message) => new AppError(409, 'CONFLICT', message);
export const gone = (message = 'El enlace ya no está disponible') =>
  new AppError(410, 'GONE', message);
export const businessRule = (message, details) =>
  new AppError(422, 'BUSINESS_RULE', message, details);
export const notImplemented = (what) =>
  new AppError(501, 'NOT_IMPLEMENTED', `${what} aún no está implementado`);

export function notFoundHandler(req, _res, next) {
  next(notFound(`Ruta no encontrada: ${req.method} ${req.path}`));
}

// Express 5 envía aquí también los errores de las funciones async.
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Datos de entrada no válidos',
      details: err.issues.map((i) => ({ field: i.path.join('.'), issue: i.code })),
    });
  }
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: err.error,
      message: err.message,
      ...(err.details && { details: err.details }),
    });
  }
  console.error(err);
  return res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Error interno del servidor' });
}
