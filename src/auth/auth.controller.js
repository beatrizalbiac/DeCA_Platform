import * as authService from './auth.service.js';
import {
  validateCompanyRegistration,
  validateLogin,
  validateNewUser,
  validateSearchQuery,
} from './auth.validation.js';

export async function registerCompany(req, res) {
  const data = validateCompanyRegistration(req.body ?? {});
  const result = await authService.registerCompany(data);
  res.status(201).json(result);
}

export async function login(req, res) {
  const { email, password } = validateLogin(req.body ?? {});
  const result = await authService.login(email, password);
  res.json(result);
}

export function me(req, res) {
  res.json(req.user);
}

export async function addUser(req, res) {
  const data = validateNewUser(req.body ?? {});
  const result = await authService.addUserToCompany(req.params.id, req.user, data);
  res.status(201).json(result);
}

export async function searchDecas(req, res) {
  const filters = validateSearchQuery(req.query);
  const result = await authService.searchDecas(req.user, filters);
  res.json(result);
}
