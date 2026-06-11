require('dotenv').config();

const mysql = require('mysql2/promise');

const toNumber = (value, fallback) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

let pool;

const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: toNumber(process.env.DB_PORT, 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'cookscope',
      waitForConnections: true,
      connectionLimit: toNumber(process.env.DB_POOL_SIZE, 10),
      queueLimit: 0,
      charset: 'utf8mb4'
    });
  }

  return pool;
};

const query = async (sql, params = []) => {
  const [rows] = await getPool().query(sql, params);
  return rows;
};

const execute = async (sql, params = []) => {
  const [result] = await getPool().execute(sql, params);
  return result;
};

const withTransaction = async (work) => {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const closePool = async () => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};

module.exports = {
  getPool,
  query,
  execute,
  withTransaction,
  closePool
};

