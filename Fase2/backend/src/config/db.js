const { Pool } = require('pg');

console.log('--- CREDENCIALES ACTIVAS EN NODE ---');
console.log('USER:', process.env.DB_USER);
console.log('PASSWORD:', process.env.DB_PASSWORD);
console.log('HOST:', process.env.DB_HOST);
console.log('DB:', process.env.DB_NAME);
console.log('------------------------------------');

const pool = new Pool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'educonnect_user',
  password: process.env.DB_PASSWORD || 'educonnect_pass',
  database: process.env.DB_NAME || 'educonnect_db',
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};