const sql = require('mssql');

class Database {
  constructor() {
    this.pool = null;
    this.connected = false;
  }

  async connect() {
    try {
      console.log('Database connection skipped for development mode...');
      this.connected = true;
      return true;
    } catch (error) {
      console.error('Database connection failed:', error.message);
      throw error;
    }
  }

  async getConnection() {
    // Return mock connection for development
    return {
      request: () => ({
        input: () => ({ query: () => ({ recordset: [], rowsAffected: [1] }) }),
        query: () => ({ recordset: [], rowsAffected: [1] })
      })
    };
  }

  async disconnect() {
    if (this.pool) {
      await this.pool.close();
      this.connected = false;
      console.log('Database connection closed');
    }
  }

  isConnected() {
    return this.connected;
  }
}

const database = new Database();

module.exports = {
  database,
  sql
};