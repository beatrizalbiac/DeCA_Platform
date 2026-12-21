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

// DeCAs en los que la empresa aparece como expedidor o como transportista
export async function searchDecasByNif(nif, filters) {
  let sql = `SELECT id, status, shipper_nif, shipper_name, carrier_nif, carrier_name,
               transport_date, current_version, created_at, issued_at, completed_at
             FROM decas
             WHERE (shipper_nif = ? OR carrier_nif = ?)`;
  const params = [nif, nif];

  if (filters.from) {
    sql += ' AND created_at >= ?';
    params.push(filters.from);
  }
  if (filters.to) {
    sql += ' AND created_at < DATE_ADD(?, INTERVAL 1 DAY)';
    params.push(filters.to);
  }
  if (filters.status) {
    sql += ' AND status = ?';
    params.push(filters.status);
  }
  sql += ' ORDER BY created_at DESC LIMIT 100';

  return await pool.query(sql, params);
}
