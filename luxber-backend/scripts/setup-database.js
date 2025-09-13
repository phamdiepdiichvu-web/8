const sql = require('mssql');
require('dotenv').config();

const config = {
  server: process.env.DB_SERVER,
  port: parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
    requestTimeout: 30000,
    connectionTimeout: 30000
  }
};

async function setupDatabase() {
  try {
    console.log('🔗 Connecting to SQL Server...');
    console.log(`📍 Server: ${config.server}:${config.port}`);
    console.log(`📊 Database: ${config.database}`);
    
    const pool = await sql.connect(config);
    console.log('✅ Connected to SQL Server successfully!');
    
    // Create tables
    console.log('🔧 Creating database tables...');
    
    // Drop existing tables if they exist (in correct order due to foreign keys)
    await pool.request().query(`
      IF OBJECT_ID('bookings', 'U') IS NOT NULL DROP TABLE bookings;
      IF OBJECT_ID('customers', 'U') IS NOT NULL DROP TABLE customers;
      IF OBJECT_ID('staff', 'U') IS NOT NULL DROP TABLE staff;
      IF OBJECT_ID('services', 'U') IS NOT NULL DROP TABLE services;
      IF OBJECT_ID('users', 'U') IS NOT NULL DROP TABLE users;
    `);
    
    // Create Users table
    await pool.request().query(`
      CREATE TABLE users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        email NVARCHAR(255) UNIQUE NOT NULL,
        password NVARCHAR(255) NOT NULL,
        role NVARCHAR(50) DEFAULT 'user',
        is_active BIT DEFAULT 1,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      );
    `);
    
    // Create Services table
    await pool.request().query(`
      CREATE TABLE services (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        description NVARCHAR(MAX),
        price DECIMAL(10,2) NOT NULL,
        duration INT NOT NULL,
        category NVARCHAR(100) NOT NULL,
        image_url NVARCHAR(500),
        is_active BIT DEFAULT 1,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      );
    `);
    
    // Create Staff table
    await pool.request().query(`
      CREATE TABLE staff (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        email NVARCHAR(255) UNIQUE NOT NULL,
        phone NVARCHAR(20),
        position NVARCHAR(100) NOT NULL,
        salary DECIMAL(10,2),
        hire_date DATE,
        avatar NVARCHAR(500),
        skills NVARCHAR(MAX),
        is_active BIT DEFAULT 1,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      );
    `);
    
    // Create Customers table
    await pool.request().query(`
      CREATE TABLE customers (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        email NVARCHAR(255),
        phone NVARCHAR(20),
        address NVARCHAR(MAX),
        date_of_birth DATE,
        gender NVARCHAR(10),
        notes NVARCHAR(MAX),
        total_visits INT DEFAULT 0,
        total_spent DECIMAL(10,2) DEFAULT 0,
        last_visit DATETIME2,
        status NVARCHAR(20) DEFAULT 'active',
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      );
    `);
    
    // Create Bookings table
    await pool.request().query(`
      CREATE TABLE bookings (
        id INT IDENTITY(1,1) PRIMARY KEY,
        customer_id INT NOT NULL,
        service_id INT NOT NULL,
        staff_id INT NOT NULL,
        appointment_date DATE NOT NULL,
        appointment_time TIME NOT NULL,
        status NVARCHAR(20) DEFAULT 'pending',
        notes NVARCHAR(MAX),
        total_amount DECIMAL(10,2) NOT NULL,
        payment_status NVARCHAR(20) DEFAULT 'unpaid',
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (customer_id) REFERENCES customers(id),
        FOREIGN KEY (service_id) REFERENCES services(id),
        FOREIGN KEY (staff_id) REFERENCES staff(id)
      );
    `);
    
    console.log('✅ Tables created successfully!');
    
    // Insert sample data
    console.log('📝 Inserting sample data...');
    
    // Insert admin user
    await pool.request().query(`
      INSERT INTO users (name, email, password, role) VALUES 
      ('Admin User', 'admin@luxber.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
    `);
    
    // Insert sample services
    await pool.request().query(`
      INSERT INTO services (name, description, price, duration, category) VALUES 
      ('Cắt tóc nam', 'Cắt tóc nam chuyên nghiệp với phong cách hiện đại', 150000, 30, 'Hair'),
      ('Cắt tóc nữ', 'Cắt tóc nữ theo xu hướng thời trang', 200000, 45, 'Hair'),
      ('Uốn tóc', 'Uốn tóc tạo kiểu theo yêu cầu', 800000, 120, 'Hair'),
      ('Nhuộm tóc', 'Nhuộm tóc màu thời trang', 600000, 90, 'Hair'),
      ('Gội đầu massage', 'Gội đầu kết hợp massage thư giãn', 100000, 20, 'Treatment'),
      ('Duỗi tóc', 'Duỗi tóc thẳng tự nhiên', 500000, 90, 'Hair');
    `);
    
    // Insert sample staff
    await pool.request().query(`
      INSERT INTO staff (name, email, phone, position, salary, hire_date) VALUES 
      ('Nguyễn Văn An', 'an@luxber.com', '0901234567', 'Senior Stylist', 15000000, '2023-01-15'),
      ('Trần Thị Bình', 'binh@luxber.com', '0901234568', 'Junior Stylist', 10000000, '2023-03-20'),
      ('Lê Văn Cường', 'cuong@luxber.com', '0901234569', 'Colorist', 12000000, '2023-02-10'),
      ('Phạm Thị Dung', 'dung@luxber.com', '0901234570', 'Senior Stylist', 14000000, '2022-11-05'),
      ('Hoàng Văn Em', 'em@luxber.com', '0901234571', 'Receptionist', 8000000, '2023-04-01');
    `);
    
    // Insert sample customers
    await pool.request().query(`
      INSERT INTO customers (name, email, phone, address, total_visits, total_spent, status) VALUES 
      ('Nguyễn Thị Lan', 'lan@email.com', '0987654321', '123 Nguyễn Trãi, Hà Nội', 5, 750000, 'active'),
      ('Trần Văn Minh', 'minh@email.com', '0987654322', '456 Lê Lợi, TP.HCM', 3, 450000, 'active'),
      ('Lê Thị Nga', 'nga@email.com', '0987654323', '789 Trần Hưng Đạo, Đà Nẵng', 8, 1200000, 'active'),
      ('Phạm Văn Oanh', 'oanh@email.com', '0987654324', '321 Hai Bà Trưng, Hà Nội', 2, 300000, 'active'),
      ('Hoàng Thị Phương', 'phuong@email.com', '0987654325', '654 Nguyễn Huệ, TP.HCM', 6, 900000, 'active');
    `);
    
    // Insert sample bookings
    await pool.request().query(`
      INSERT INTO bookings (customer_id, service_id, staff_id, appointment_date, appointment_time, status, total_amount, payment_status) VALUES 
      (1, 1, 1, '2025-09-15', '09:00:00', 'confirmed', 150000, 'paid'),
      (2, 3, 3, '2025-09-15', '10:30:00', 'confirmed', 800000, 'paid'),
      (3, 2, 2, '2025-09-16', '14:00:00', 'pending', 200000, 'unpaid'),
      (4, 4, 3, '2025-09-16', '15:30:00', 'confirmed', 600000, 'paid'),
      (5, 5, 1, '2025-09-17', '11:00:00', 'pending', 100000, 'unpaid');
    `);
    
    console.log('✅ Sample data inserted successfully!');
    console.log('🎉 Database setup completed!');
    
    await pool.close();
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    process.exit(1);
  }
}

setupDatabase();