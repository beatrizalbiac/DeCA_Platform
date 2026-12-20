import { v7 as uuid } from 'uuid';
import { pool, withTransaction } from '../common/db.js';

export async function findCompanyByNif(nif) {
  const rows = await pool.query('SELECT * FROM companies WHERE nif = ?', [nif]);
  return rows[0] ?? null;
}

export async function findCompanyById(id) {
  const rows = await pool.query('SELECT * FROM companies WHERE id = ?', [id]);
  return rows[0] ?? null;
}

export async function findUserByEmail(email) {
  const rows = await pool.query(
    `SELECT u.id, u.company_id, u.email, u.password_hash, u.role, c.nif
     FROM users u
     JOIN companies c ON c.id = u.company_id
     WHERE u.email = ?`,
    [email],
  );
  return rows[0] ?? null;
}

// Empresa y admin en la misma transacción
export async function createCompanyWithAdmin(company, admin) {
  const companyId = uuid();
  const userId = uuid();

  await withTransaction(async (conn) => {
    await conn.query(
      `INSERT INTO companies (id, nif, legal_name, address, has_transport_authorization)
       VALUES (?, ?, ?, ?, ?)`,
      [
        companyId,
        company.nif,
        company.legalName,
        company.address,
        company.hasTransportAuthorization,
      ],
    );
    await conn.query(
      `INSERT INTO users (id, company_id, email, password_hash, role)
       VALUES (?, ?, ?, ?, 'admin')`,
      [userId, companyId, admin.email, admin.passwordHash],
    );
  });

  return { companyId: companyId, userId: userId };
}

export async function createUser(companyId, email, passwordHash, role) {
  const userId = uuid();
  await pool.query(
    'INSERT INTO users (id, company_id, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    [userId, companyId, email, passwordHash, role],
  );
  return userId;
}
