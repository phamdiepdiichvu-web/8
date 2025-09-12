const sql = require('mssql');
require('dotenv').config();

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
        input: (name, value) => ({
          query: async (sql) => ({
            recordset: [
              // Mock data for development
              { id: 1, name: 'Sample Service', price: 100000, duration: 60, category: 'Hair' },
              { id: 2, name: 'Sample Staff', email: 'staff@luxber.com', position: 'Stylist' }
            ],
            rowsAffected: [1]
          })
        }),
        query: async (sql) => ({
          recordset: [
            { id: 1, name: 'Sample Data', created_at: new Date() }
          ],
          rowsAffected: [1]
        })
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