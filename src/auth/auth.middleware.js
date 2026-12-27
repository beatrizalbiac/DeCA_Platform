import { forbidden, unauthorized } from '../common/errors.js';
import { verifyToken } from './auth.service.js';

// Authorization: Bearer <token>  ->  req.user = { userId, companyId, nif, role }
export function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(unauthorized('Falta el token de autorización'));
  }

  const payload = verifyToken(token);
  if (!payload) {
    return next(unauthorized('Token inválido o caducado'));
  }

  req.user = {
    userId: payload.userId,
    companyId: payload.companyId,
    nif: payload.nif,
    role: payload.role,
  };
  next();
}

// Se usa siempre después de requireAuth
export function requireAdmin(req, _res, next) {
  if (req.user.role !== 'admin') {
    return next(forbidden('Solo el administrador de la empresa puede hacer esto'));
  }
  next();
}
