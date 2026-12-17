// Parte 2. Contrato: si el JWT es válido, req.user = { userId, companyId, nif, role }; si no, 401.
import { notImplemented } from '../common/errors.js';

export function requireAuth(_req, _res, next) {
  next(notImplemented('requireAuth'));
}
