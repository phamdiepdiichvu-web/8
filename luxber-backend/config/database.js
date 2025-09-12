const sql = require('mssql');
require('dotenv').config();

// Mock data for development
const mockData = {
  services: [
    { id: 1, name: 'Cắt tóc nam', price: 150000, duration: 30, category: 'Hair', description: 'Cắt tóc nam chuyên nghiệp', is_active: true, created_at: new Date() },
    { id: 2, name: 'Uốn tóc nữ', price: 800000, duration: 120, category: 'Hair', description: 'Uốn tóc nữ theo xu hướng', is_active: true, created_at: new Date() },
    { id: 3, name: 'Nhuộm tóc', price: 600000, duration: 90, category: 'Hair', description: 'Nhuộm tóc màu thời trang', is_active: true, created_at: new Date() }
  ],
  staff: [
    { id: 1, name: 'Nguyễn Văn A', email: 'a@luxber.com', phone: '0901234567', position: 'Senior Stylist', is_active: true, created_at: new Date() },
    { id: 2, name: 'Trần Thị B', email: 'b@luxber.com', phone: '0901234568', position: 'Junior Stylist', is_active: true, created_at: new Date() },
    { id: 3, name: 'Lê Văn C', email: 'c@luxber.com', phone: '0901234569', position: 'Colorist', is_active: true, created_at: new Date() }
  ],
  customers: [
    { id: 1, name: 'Khách hàng 1', email: 'customer1@email.com', phone: '0987654321', address: 'Hà Nội', created_at: new Date() },
    { id: 2, name: 'Khách hàng 2', email: 'customer2@email.com', phone: '0987654322', address: 'TP.HCM', created_at: new Date() }
  ],
  bookings: [
    { 
      id: 1, 
      customer_id: 1, 
      service_id: 1, 
      staff_id: 1, 
      booking_date: new Date(Date.now() + 86400000), 
      booking_time: '10:00', 
      status: 'confirmed',
      notes: 'Khách hàng VIP',
      created_at: new Date()
    }
  ]
};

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
    return {
      request: () => ({
        input: function(name, value) {
          this.params = this.params || {};
          this.params[name] = value;
          return this;
        },
        query: async function(sql) {
          // Mock query responses based on SQL
          if (sql.includes('SELECT') && sql.includes('services')) {
            return { recordset: mockData.services, rowsAffected: [mockData.services.length] };
          }
          if (sql.includes('SELECT') && sql.includes('staff')) {
            return { recordset: mockData.staff, rowsAffected: [mockData.staff.length] };
          }
          if (sql.includes('SELECT') && sql.includes('customers')) {
            return { recordset: mockData.customers, rowsAffected: [mockData.customers.length] };
          }
          if (sql.includes('SELECT') && sql.includes('bookings')) {
            return { recordset: mockData.bookings, rowsAffected: [mockData.bookings.length] };
          }
          if (sql.includes('INSERT') && sql.includes('services')) {
            const newService = {
              id: mockData.services.length + 1,
              name: this.params?.name || 'New Service',
              price: this.params?.price || 100000,
              duration: this.params?.duration || 60,
              category: this.params?.category || 'Hair',
              description: this.params?.description || '',
              is_active: true,
              created_at: new Date()
            };
            mockData.services.push(newService);
            return { recordset: [newService], rowsAffected: [1] };
          }
          return { recordset: [], rowsAffected: [0] };
        }
      })
    };
  }

  async query(queryString, params = {}) {
    try {
      const pool = await this.getConnection();
      const request = pool.request();
      
      // Add parameters
      Object.keys(params).forEach(key => {
        request.input(key, params[key]);
      });

      return await request.query(queryString);
    } catch (error) {
      console.error('Database query error:', error.message);
      throw error;
    }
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