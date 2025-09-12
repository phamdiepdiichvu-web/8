const sql = require('mssql');
require('dotenv').config();

// Database configuration
const config = {
  server: process.env.DB_SERVER || 'localhost',
  port: parseInt(process.env.DB_PORT) || 1433,
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'luxber_salon1',
  options: {
    encrypt: false, // Use true for Azure SQL
    trustServerCertificate: true, // Use true for self-signed certificates
    enableArithAbort: true,
    connectionTimeout: 30000,
    requestTimeout: 30000
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

class Database {
  constructor() {
    this.pool = null;
    this.connected = false;
  }

  async connect() {
    try {
      console.log('🔗 Connecting to SQL Server database...');
      console.log(`📍 Server: ${config.server}:${config.port}`);
      console.log(`📊 Database: ${config.database}`);
      
      this.pool = await sql.connect(config);
      this.connected = true;
      
      console.log('✅ Database connected successfully!');
      return true;
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      this.connected = false;
      throw error;
    }
  }

  async getConnection() {
    if (!this.connected || !this.pool) {
      await this.connect();
    }
    return this.pool;
  }

  async query(queryString, params = {}) {
    try {
      const pool = await this.getConnection();
      const request = pool.request();
      
      // Add parameters
      Object.keys(params).forEach(key => {
        request.input(key, params[key]);
      });

      const result = await request.query(queryString);
      return result;
    } catch (error) {
      console.error('Database query error:', error.message);
      throw error;
    }
  }

  async disconnect() {
    if (this.pool) {
      await this.pool.close();
      this.connected = false;
      console.log('🔌 Database connection closed');
    }
  }

  isConnected() {
    return this.connected;
  }

  // Test database connection
  async testConnection() {
    try {
      const result = await this.query('SELECT 1 as test');
      console.log('✅ Database test query successful');
      return true;
    } catch (error) {
      console.error('❌ Database test query failed:', error.message);
      return false;
    }
  }
}

const database = new Database();

module.exports = {
  database,
  sql,
  config
};