const { Pool } = require('pg');

// Reads connection info from environment variables.
// Locally these come from your .env file / docker-compose.
// In Azure, these come from Container App environment variables.
const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: process.env.PGPORT || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'devpass',
  database: process.env.PGDATABASE || 'miniblog',
});

module.exports = pool;
