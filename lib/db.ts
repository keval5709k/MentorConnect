import mysql, { Pool } from 'mysql2/promise';

const globalForDb = globalThis as unknown as {
  pool: Pool | undefined;
};

function createPool(): Pool {
  const ssl = process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined;

  return mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mentorconnect',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ssl,
  });
}

const pool: Pool = globalForDb.pool ?? createPool();

if (process.env.NODE_ENV !== 'production') {
  globalForDb.pool = pool;
}

export default pool;
