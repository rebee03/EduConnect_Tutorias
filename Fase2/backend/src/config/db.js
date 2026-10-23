const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || '3.147.239.181',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'educonnect_user',
  password: process.env.DB_PASSWORD || 'educonnect_pass',
  database: process.env.DB_NAME || 'educonnect_db',
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};