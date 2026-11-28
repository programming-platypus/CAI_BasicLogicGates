import 'dotenv/config';
import mariadb from 'mariadb';

const required = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  throw new Error(`Missing database configuration: ${missing.join(', ')}. Copy .env.example to .env and configure MariaDB.`);
}

if (!/^[A-Za-z0-9_]+$/.test(process.env.DB_NAME)) {
  throw new Error('DB_NAME may contain only letters, numbers, and underscores.');
}

export const databaseName = process.env.DB_NAME;
export const databaseConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: databaseName,
  connectionLimit: 10,
  bigIntAsNumber: true,
  dateStrings: true,
};

export const pool = mariadb.createPool(databaseConfig);
