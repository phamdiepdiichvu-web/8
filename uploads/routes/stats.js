import { db } from '../config/database.js';

// GET /api/stats - Get website statistics
export const getStats = async (req, res) => {
  try {
    console.log('📊 Fetching website statistics...');
    
    if (db.useSQLite) {
      // SQLite queries
      const totalBookings = await new Promise((resolve, reject) => {
        db.sqliteDb.get('SELECT COUNT(*) as count FROM bookings WHERE status != ?', ['cancelled'], (err, row) => {
          if (err) reject(err);
          else resolve(row?.count || 0);
        });
      });

      const totalCustomers = await new Promise((resolve, reject) => {
        db.sqliteDb.get('SELECT COUNT(*) as count FROM users WHERE role = ?', ['customer'], (err, row) => {
          if (err) reject(err);
          else resolve(row?.count || 0);
        });
      });

      const totalServices = await new Promise((resolve, reject) => {
        db.sqliteDb.get('SELECT COUNT(*) as count FROM services WHERE isActive = ?', [1], (err, row) => {
          if (err) reject(err);
          else resolve(row?.count || 0);
        });
      });

      const monthlyBookings = await new Promise((resolve, reject) => {
        db.sqliteDb.get(`
          SELECT COUNT(*) as count 
          FROM bookings 
          WHERE strftime('%Y-%m', createdAt) = strftime('%Y-%m', 'now')
          AND status != ?
        `, ['cancelled'], (err, row) => {
          if (err) reject(err);
          else resolve(row?.count || 0);
        });
      });

      const stats = {
        totalBookings: totalBookings,
        totalCustomers: totalCustomers,
        totalServices: totalServices,
        monthlyBookings: monthlyBookings,
        averageRating: 4.8,
        experienceYears: 15,
        satisfactionRate: 98
      };

      console.log('✅ Stats fetched successfully (SQLite):', stats);
      
      res.json({
        success: true,
        data: stats
      });

    } else {
      // SQL Server queries
      const pool = db.sqlServerPool;
      
      const bookingsResult = await pool.request()
        .query('SELECT COUNT(*) as totalBookings FROM bookings WHERE status != \'cancelled\'');
      
      const customersResult = await pool.request()
        .query('SELECT COUNT(*) as totalCustomers FROM users WHERE role = \'customer\'');
      
      const servicesResult = await pool.request()
        .query('SELECT COUNT(*) as totalServices FROM services WHERE isActive = 1');
      
      const monthlyBookingsResult = await pool.request()
        .query(`
          SELECT COUNT(*) as monthlyBookings 
          FROM bookings 
          WHERE MONTH(createdAt) = MONTH(GETDATE()) 
          AND YEAR(createdAt) = YEAR(GETDATE())
          AND status != 'cancelled'
        `);
      
      const stats = {
        totalBookings: bookingsResult.recordset[0].totalBookings || 0,
        totalCustomers: customersResult.recordset[0].totalCustomers || 0,
        totalServices: servicesResult.recordset[0].totalServices || 0,
        monthlyBookings: monthlyBookingsResult.recordset[0].monthlyBookings || 0,
        averageRating: 4.8,
        experienceYears: 15,
        satisfactionRate: 98
      };
      
      console.log('✅ Stats fetched successfully (SQL Server):', stats);
      
      res.json({
        success: true,
        data: stats
      });
    }
    
  } catch (error) {
    console.error('❌ Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thống kê',
      error: error.message
    });
  }
};

// GET /api/stats/featured-services - Get featured services for homepage
export const getFeaturedServices = async (req, res) => {
  try {
    console.log('🌟 Fetching featured services...');
    
    if (db.useSQLite) {
      const featuredServices = await new Promise((resolve, reject) => {
        db.sqliteDb.all(`
          SELECT id, name, description, price, duration, category, isActive
          FROM services 
          WHERE isActive = 1 
          ORDER BY price DESC
          LIMIT 3
        `, (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        });
      });

      console.log(`✅ Found ${featuredServices.length} featured services (SQLite)`);
      
      res.json({
        success: true,
        data: {
          services: featuredServices
        }
      });

    } else {
      const pool = db.sqlServerPool;
      
      const result = await pool.request()
        .query(`
          SELECT TOP 3 
            id, name, description, price, duration, category, isActive
          FROM services 
          WHERE isActive = 1 
          ORDER BY price DESC
        `);
      
      const featuredServices = result.recordset;
      
      console.log(`✅ Found ${featuredServices.length} featured services (SQL Server)`);
      
      res.json({
        success: true,
        data: {
          services: featuredServices
        }
      });
    }
    
  } catch (error) {
    console.error('❌ Error fetching featured services:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy dịch vụ nổi bật',
      error: error.message
    });
  }
};

// GET /api/stats/testimonials - Get customer testimonials
export const getTestimonials = async (req, res) => {
  try {
    console.log('💬 Fetching testimonials...');
    
    // Mock testimonials data for now - can be replaced with real database later
    const testimonials = [
      {
        id: 'testimonial-001',
        customerName: 'Nguyễn Văn Minh',
        rating: 5,
        comment: 'Dịch vụ tuyệt vời! Thợ cắt rất chuyên nghiệp và tận tâm. Tôi sẽ quay lại.',
        serviceUsed: 'Cắt Tóc Nam Cơ Bản',
        date: '2025-09-10',
        avatar: null
      },
      {
        id: 'testimonial-002', 
        customerName: 'Trần Thị Lan',
        rating: 5,
        comment: 'Không gian tiệm rất sang trọng, sạch sẽ. Giá cả hợp lý, chất lượng tốt.',
        serviceUsed: 'Cắt Tóc + Gội + Massage',
        date: '2025-09-08',
        avatar: null
      },
      {
        id: 'testimonial-003',
        customerName: 'Lê Hoàng Nam',
        rating: 4,
        comment: 'Thợ cắt tóc có tay nghề cao, tư vấn kiểu tóc phù hợp. Rất hài lòng!',
        serviceUsed: 'Nhuộm Tóc',
        date: '2025-09-05',
        avatar: null
      }
    ];
    
    console.log(`✅ Found ${testimonials.length} testimonials`);
    
    res.json({
      success: true,
      data: {
        testimonials: testimonials
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching testimonials:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy đánh giá khách hàng',
      error: error.message
    });
  }
};