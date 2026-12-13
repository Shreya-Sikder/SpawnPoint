import mysql from 'mysql2/promise';
import { config } from './config.js';

export const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: false,
  timezone: 'Z',
});

// Store and read every DATETIME in UTC, whatever time zone the MySQL server or laptop uses.
// (Without this, a MySQL server set to Asia/Dhaka would make all message times 6 hours off.)
pool.on('connection', (conn) => {
  conn.query("SET time_zone = '+00:00'");
});

/** Run a query and return the rows. */
export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

/** Run fn inside a transaction. fn receives a connection; throw to roll back. */
export async function transaction(fn) {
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
