// Pool de conexiones a MariaDB compartido por todos los módulos (como en clase).
import mariadb from 'mariadb';
import { config } from './config.js';

export const pool = mariadb.createPool({
  ...config.db,
  connectionLimit: 5,
  timezone: 'Z', // fechas en UTC
  utcDates: true,
  insertIdAsNumber: true,
  decimalAsNumber: true,
});

// Ejecuta varias consultas en una transacción: si una falla, se deshacen todas.
// Uso: await withTransaction(async (conn) => { await conn.query(...); await conn.query(...); });
export async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
