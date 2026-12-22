import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from '../common/config.js';
import { conflict, notFound, unauthorized } from '../common/errors.js';
import * as authRepository from './auth.repository.js';

const SALT_ROUNDS = 10;

export function generateToken(user) {
  const payload = {
    userId: user.id,
    companyId: user.company_id,
    nif: user.nif,
    role: user.role,
  };
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch {
    return null;
  }
}

export async function registerCompany(data) {
  if (await authRepository.findCompanyByNif(data.nif)) {
    throw conflict('Ya existe una empresa registrada con ese NIF');
  }
  if (await authRepository.findUserByEmail(data.email)) {
    throw conflict('Ya existe un usuario con ese email');
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  let ids;
  try {
    ids = await authRepository.createCompanyWithAdmin(data, {
      email: data.email,
      passwordHash: passwordHash,
    });
  } catch (err) {
    // Registro simultáneo con el mismo NIF o email
    if (err.code === 'ER_DUP_ENTRY') {
      throw conflict('El NIF o el email ya están registrados');
    }
    throw err;
  }

  return {
    company: {
      id: ids.companyId,
      nif: data.nif,
      legalName: data.legalName,
      address: data.address,
      hasTransportAuthorization: data.hasTransportAuthorization,
    },
    admin: {
      id: ids.userId,
      email: data.email,
      role: 'admin',
    },
  };
}

export async function login(email, password) {
  const user = await authRepository.findUserByEmail(email);

  // Mismo error en ambos casos para no revelar qué emails existen
  if (!user) {
    throw unauthorized('Credenciales incorrectas');
  }
  const loginOk = await bcrypt.compare(password, user.password_hash);
  if (!loginOk) {
    throw unauthorized('Credenciales incorrectas');
  }

  return {
    token: generateToken(user),
    expiresIn: config.jwtExpiresIn,
  };
}

export async function addUserToCompany(companyId, currentUser, data) {
  // Un admin solo puede dar de alta usuarios en su propia empresa
  if (companyId !== currentUser.companyId) {
    throw notFound('Empresa no encontrada');
  }
  if (await authRepository.findUserByEmail(data.email)) {
    throw conflict('Ya existe un usuario con ese email');
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  let userId;
  try {
    userId = await authRepository.createUser(companyId, data.email, passwordHash, data.role);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw conflict('Ya existe un usuario con ese email');
    }
    throw err;
  }

  return {
    id: userId,
    companyId: companyId,
    email: data.email,
    role: data.role,
  };
}

export async function searchDecas(currentUser, filters) {
  const rows = await authRepository.searchDecasByNif(currentUser.nif, filters);

  return rows.map((row) => ({
    id: row.id,
    status: row.status,
    myRole: row.shipper_nif === currentUser.nif ? 'shipper' : 'carrier',
    shipper: { nif: row.shipper_nif, name: row.shipper_name },
    carrier: { nif: row.carrier_nif, name: row.carrier_name },
    transportDate: row.transport_date,
    version: row.current_version,
    createdAt: row.created_at,
    issuedAt: row.issued_at,
    completedAt: row.completed_at,
  }));
}
