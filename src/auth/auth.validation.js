// Validación de los datos de entrada. Devuelve los datos normalizados o lanza un 400.
import { badRequest } from '../common/errors.js';

export function normalizeNif(nif) {
  return String(nif).replaceAll(' ', '').replaceAll('-', '').toUpperCase();
}

function checkText(errors, field, value, maxLength) {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push({ field: field, issue: 'required' });
  } else if (value.trim().length > maxLength) {
    errors.push({ field: field, issue: 'too_long' });
  }
}

function checkNif(errors, value) {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push({ field: 'nif', issue: 'required' });
  } else if (normalizeNif(value).length !== 9) {
    errors.push({ field: 'nif', issue: 'invalid_nif' });
  }
}

function checkEmail(errors, value) {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push({ field: 'email', issue: 'required' });
  } else if (!value.includes('@') || !value.includes('.') || value.length > 254) {
    errors.push({ field: 'email', issue: 'invalid_format' });
  }
}

// bcrypt solo usa los primeros 72 caracteres
function checkNewPassword(errors, value) {
  if (typeof value !== 'string' || value === '') {
    errors.push({ field: 'password', issue: 'required' });
  } else if (value.length < 8) {
    errors.push({ field: 'password', issue: 'too_short' });
  } else if (value.length > 72) {
    errors.push({ field: 'password', issue: 'too_long' });
  }
}

export function validateCompanyRegistration(body) {
  const errors = [];

  checkNif(errors, body.nif);
  checkText(errors, 'legalName', body.legalName, 200);
  checkText(errors, 'address', body.address, 300);
  if (
    body.hasTransportAuthorization !== undefined &&
    typeof body.hasTransportAuthorization !== 'boolean'
  ) {
    errors.push({ field: 'hasTransportAuthorization', issue: 'must_be_boolean' });
  }
  checkEmail(errors, body.email);
  checkNewPassword(errors, body.password);

  if (errors.length > 0) {
    throw badRequest('Datos de registro no válidos', errors);
  }

  return {
    nif: normalizeNif(body.nif),
    legalName: body.legalName.trim(),
    address: body.address.trim(),
    hasTransportAuthorization: body.hasTransportAuthorization ?? false,
    email: body.email.trim().toLowerCase(),
    password: body.password,
  };
}

export function validateLogin(body) {
  const errors = [];

  if (typeof body.email !== 'string' || body.email.trim() === '') {
    errors.push({ field: 'email', issue: 'required' });
  }
  if (typeof body.password !== 'string' || body.password === '') {
    errors.push({ field: 'password', issue: 'required' });
  }

  if (errors.length > 0) {
    throw badRequest('Faltan el email o la contraseña', errors);
  }

  return {
    email: body.email.trim().toLowerCase(),
    password: body.password,
  };
}

export function validateNewUser(body) {
  const errors = [];

  checkEmail(errors, body.email);
  checkNewPassword(errors, body.password);
  if (body.role !== undefined && body.role !== 'admin' && body.role !== 'member') {
    errors.push({ field: 'role', issue: 'invalid_value' });
  }

  if (errors.length > 0) {
    throw badRequest('Datos del usuario no válidos', errors);
  }

  return {
    email: body.email.trim().toLowerCase(),
    password: body.password,
    role: body.role ?? 'member',
  };
}
