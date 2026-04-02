// src/backend/config/database.js
// Database configuration for Templeman application
const { Pool } = require('pg');

// Database connection configuration
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'templeman_db',
  user: process.env.DB_USER || 'templeman_user',
  password: process.env.DB_PASSWORD || 'templeman_password',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
});

// Test database connection
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('Database connection successful');
    client.release();
    return true;
  } catch (err) {
    console.error('Database connection failed:', err.stack);
    return false;
  }
};

module.exports = {
  pool,
  testConnection
};