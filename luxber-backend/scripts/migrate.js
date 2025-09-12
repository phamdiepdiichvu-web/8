const { database, sql } = require('../config/database');

const createTables = async () => {
  try {
    await database.connect();
    console.log('🚀 Starting database migration...');

    // Create Users table
    await database.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
      CREATE TABLE users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        email NVARCHAR(255) UNIQUE NOT NULL,
        password NVARCHAR(255) NOT NULL,
        name NVARCHAR(255) NOT NULL,
        phone NVARCHAR(20),
        role NVARCHAR(50) DEFAULT 'admin',
        avatar NVARCHAR(500),
        is_active BIT DEFAULT 1,
        email_verified BIT DEFAULT 0,
        last_login DATETIME2,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      )
    `);

    // Create Customers table
    await database.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='customers' AND xtype='U')
      CREATE TABLE customers (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        email NVARCHAR(255) UNIQUE,
        phone NVARCHAR(20) NOT NULL,
        address NVARCHAR(500),
        date_of_birth DATE,
        gender NVARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
        notes NTEXT,
        total_visits INT DEFAULT 0,
        total_spent DECIMAL(15,2) DEFAULT 0,
        last_visit DATETIME2,
        status NVARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'vip')),
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      )
    `);

    // Create Services table
    await database.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='services' AND xtype='U')
      CREATE TABLE services (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        description NTEXT,
        price DECIMAL(10,2) NOT NULL,
        duration INT NOT NULL, -- in minutes
        category NVARCHAR(100) NOT NULL,
        is_active BIT DEFAULT 1,
        image_url NVARCHAR(500),
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      )
    `);

    // Create Staff table
    await database.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='staff' AND xtype='U')
      CREATE TABLE staff (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        email NVARCHAR(255) UNIQUE NOT NULL,
        phone NVARCHAR(20) NOT NULL,
        position NVARCHAR(100) NOT NULL,
        salary DECIMAL(12,2),
        hire_date DATE NOT NULL,
        is_active BIT DEFAULT 1,
        avatar NVARCHAR(500),
        skills NVARCHAR(1000), -- JSON string
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      )
    `);

    // Create Bookings table
    await database.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='bookings' AND xtype='U')
      CREATE TABLE bookings (
        id INT IDENTITY(1,1) PRIMARY KEY,
        customer_id INT NOT NULL,
        service_id INT NOT NULL,
        staff_id INT NOT NULL,
        appointment_date DATE NOT NULL,
        appointment_time TIME NOT NULL,
        status NVARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in-progress', 'completed', 'cancelled')),
        notes NTEXT,
        total_amount DECIMAL(10,2) NOT NULL,
        payment_status NVARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (customer_id) REFERENCES customers(id),
        FOREIGN KEY (service_id) REFERENCES services(id),
        FOREIGN KEY (staff_id) REFERENCES staff(id)
      )
    `);

    // Create Payments table
    await database.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='payments' AND xtype='U')
      CREATE TABLE payments (
        id INT IDENTITY(1,1) PRIMARY KEY,
        booking_id INT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        payment_method NVARCHAR(50) NOT NULL,
        payment_date DATETIME2 DEFAULT GETDATE(),
        transaction_id NVARCHAR(255),
        status NVARCHAR(20) DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
        notes NTEXT,
        created_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (booking_id) REFERENCES bookings(id)
      )
    `);

    // Create Reviews table
    await database.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='reviews' AND xtype='U')
      CREATE TABLE reviews (
        id INT IDENTITY(1,1) PRIMARY KEY,
        booking_id INT NOT NULL,
        customer_id INT NOT NULL,
        staff_id INT NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment NTEXT,
        created_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (booking_id) REFERENCES bookings(id),
        FOREIGN KEY (customer_id) REFERENCES customers(id),
        FOREIGN KEY (staff_id) REFERENCES staff(id)
      )
    `);

    // Create indexes for better performance
    await database.query(`
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_customers_email')
      CREATE INDEX idx_customers_email ON customers(email);
    `);

    await database.query(`
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_customers_phone')
      CREATE INDEX idx_customers_phone ON customers(phone);
    `);

    await database.query(`
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_bookings_date')
      CREATE INDEX idx_bookings_date ON bookings(appointment_date);
    `);

    await database.query(`
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_bookings_status')
      CREATE INDEX idx_bookings_status ON bookings(status);
    `);

    console.log('✅ Database tables created successfully');

    // Insert sample data
    await insertSampleData();

    console.log('🎉 Database migration completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  }
};

const insertSampleData = async () => {
  try {
    console.log('📝 Inserting sample data...');

    // Insert admin user
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 12);

    await database.query(`
      IF NOT EXISTS (SELECT * FROM users WHERE email = 'admin@luxber.com')
      INSERT INTO users (email, password, name, phone, role, is_active, email_verified)
      VALUES ('admin@luxber.com', @password, 'Admin LuxBer', '0123456789', 'admin', 1, 1)
    `, { password: hashedPassword });

    // Insert sample customers
    await database.query(`
      IF NOT EXISTS (SELECT * FROM customers WHERE email = 'nguyenvanan@email.com')
      INSERT INTO customers (name, email, phone, address, date_of_birth, gender, notes, total_visits, total_spent, status)
      VALUES 
        ('Nguyễn Văn An', 'nguyenvanan@email.com', '0123456789', '123 Đường ABC, Quận 1, TP.HCM', '1990-05-15', 'male', 'Khách hàng VIP, thích kiểu tóc ngắn', 25, 3750000, 'vip'),
        ('Trần Thị Bình', 'tranthib@email.com', '0987654321', '456 Đường XYZ, Quận 3, TP.HCM', '1985-08-22', 'female', 'Hay đặt lịch vào cuối tuần', 12, 1800000, 'active')
    `);

    // Insert sample services
    await database.query(`
      IF NOT EXISTS (SELECT * FROM services WHERE name = 'Cắt Tóc Nam Cơ Bản')
      INSERT INTO services (name, description, price, duration, category, is_active)
      VALUES 
        ('Cắt Tóc Nam Cơ Bản', 'Cắt tóc nam theo yêu cầu, bao gồm gội đầu', 150000, 30, 'Cắt Tóc', 1),
        ('Nhuộm Tóc Cao Cấp', 'Nhuộm tóc với thuốc nhuộm nhập khẩu', 500000, 120, 'Nhuộm Tóc', 1),
        ('Gội Massage Đầu', 'Gội đầu kết hợp massage thư giãn', 80000, 20, 'Gội Đầu', 1),
        ('Tạo Kiểu Tóc', 'Tạo kiểu tóc theo xu hướng mới nhất', 200000, 45, 'Tạo Kiểu', 1)
    `);

    // Insert sample staff
    await database.query(`
      IF NOT EXISTS (SELECT * FROM staff WHERE email = 'thominh@luxber.com')
      INSERT INTO staff (name, email, phone, position, salary, hire_date, is_active, skills)
      VALUES 
        ('Thợ Minh', 'thominh@luxber.com', '0123456789', 'Thợ Cắt Tóc Chính', 15000000, '2022-01-15', 1, '["Cắt tóc nam", "Cắt tóc nữ", "Tạo kiểu"]'),
        ('Thợ Lan', 'tholan@luxber.com', '0987654321', 'Chuyên Viên Nhuộm', 12000000, '2022-03-20', 1, '["Nhuộm tóc", "Uốn tóc", "Duỗi tóc"]'),
        ('Thợ Hùng', 'thohung@luxber.com', '0345678901', 'Thợ Cắt Tóc', 10000000, '2023-06-10', 1, '["Cắt tóc nam", "Tạo kiểu"]'),
        ('Thợ Mai', 'thomai@luxber.com', '0567890123', 'Chuyên Viên Gội Đầu', 8000000, '2023-09-01', 1, '["Gội đầu", "Massage"]')
    `);

    console.log('✅ Sample data inserted successfully');
  } catch (error) {
    console.error('❌ Failed to insert sample data:', error.message);
    throw error;
  }
};

// Run migration if called directly
if (require.main === module) {
  createTables()
    .then(() => {
      console.log('🎉 Migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration failed:', error);
      process.exit(1);
    });
}

module.exports = { createTables, insertSampleData };