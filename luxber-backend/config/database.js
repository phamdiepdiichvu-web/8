const sql = require('mssql');
require('dotenv').config();

const config = {
  server: process.env.DB_SERVER || 'localhost',
  port: parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_NAME || 'luxber_salon',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_CERT === 'true',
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
      if (this.connected) {
        return this.pool;
      }

      console.log('Connecting to SQL Server...');
      this.pool = await sql.connect(config);
      this.connected = true;
      console.log('✅ Connected to SQL Server successfully');
      
      return this.pool;
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.pool) {
        await this.pool.close();
        this.connected = false;
        console.log('📴 Disconnected from SQL Server');
      }
    } catch (error) {
      console.error('Error disconnecting from database:', error.message);
    }
  }

  async query(queryString, params = {}) {
    try {
      if (!this.connected) {
        await this.connect();
      }

      const request = this.pool.request();
      
      // Add parameters to request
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

  async execute(procedureName, params = {}) {
    try {
      if (!this.connected) {
        await this.connect();
      }

      const request = this.pool.request();
      
      // Add parameters to request
      Object.keys(params).forEach(key => {
        request.input(key, params[key]);
      });

      const result = await request.execute(procedureName);
      return result;
    } catch (error) {
      console.error('Stored procedure execution error:', error.message);
      throw error;
    }
  }

  getPool() {
    return this.pool;
  }

  isConnected() {
    return this.connected;
  }
}

// Create singleton instance
const database = new Database();

module.exports = {
  database,
  sql
};