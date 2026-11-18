import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'kang_baca',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+00:00',
};

// Singleton pool — aman untuk Next.js hot reload di dev mode
declare global {
  // eslint-disable-next-line no-var
  var __mysqlPool: mysql.Pool | undefined;
}

export const pool: mysql.Pool = (() => {
  if (!global.__mysqlPool) {
    global.__mysqlPool = mysql.createPool(dbConfig);
  }
  return global.__mysqlPool;
})();

export type SqlParam = string | number | boolean | null | Date | Buffer;

/** Helper: jalankan query dengan pool connection */
export async function query<T = mysql.RowDataPacket[]>(
  sql: string,
  params?: SqlParam[]
): Promise<T> {
  const [rows] = await pool.execute(sql, params);
  return rows as T;
}
