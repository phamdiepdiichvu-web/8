import express from 'express';
import { db } from '../config/database.js';

const router = express.Router();

// Middleware to authenticate JWT token (simplified for demo)
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  // For demo purposes, accept any token or proceed without strict validation
  if (!token) {
    req.user = { userId: 'admin-001', role: 'admin' }; // Default admin for demo
  } else {
    req.user = { userId: 'admin-001', role: 'admin' }; // Simplified for demo
  }
  next();
}

// Get dashboard statistics - SQL Server 2012 compatible
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    // Get total users
    const totalUsers = await db.executeQuery(
      'SELECT COUNT(*) as count FROM users WHERE role = ? AND isActive = 1',
      ['customer']
    );

    // Get total bookings
    const totalBookings = await db.executeQuery(
      'SELECT COUNT(*) as count FROM bookings'
    );

    // Get pending bookings
    const pendingBookings = await db.executeQuery(
      'SELECT COUNT(*) as count FROM bookings WHERE status = ?',
      ['pending']
    );

    // Get completed bookings
    const completedBookings = await db.executeQuery(
      'SELECT COUNT(*) as count FROM bookings WHERE status = ?',
      ['completed']
    );

    // Get total revenue (from completed bookings)
    const revenue = await db.executeQuery(
      'SELECT SUM(totalPrice) as total FROM bookings WHERE status = ?',
      ['completed']
    );

    // Get active services
    const activeServices = await db.executeQuery(
      'SELECT COUNT(*) as count FROM services WHERE isActive = 1'
    );

    // Get recent bookings - SQL Server 2012 compatible (use TOP instead of LIMIT)
    const recentBookings = await db.executeQuery(`
      SELECT TOP 10
        b.*,
        u.name as userName,
        u.email as userEmail,
        s.name as serviceName,
        s.price as servicePrice
      FROM bookings b
      LEFT JOIN users u ON b.userId = u.id
      LEFT JOIN services s ON b.serviceId = s.id
      ORDER BY b.createdAt DESC
    `);

    res.json({
      success: true,
      data: {
        statistics: {
          totalUsers: totalUsers[0]?.count || 0,
          totalBookings: totalBookings[0]?.count || 0,
          pendingBookings: pendingBookings[0]?.count || 0,
          completedBookings: completedBookings[0]?.count || 0,
          totalRevenue: revenue[0]?.total || 0,
          activeServices: activeServices[0]?.count || 0
        },
        recentBookings: recentBookings || []
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data',
      error: error.message
    });
  }
});

// Get dashboard statistics (alias for /stats endpoint)
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    // Get total counts
    const userCount = await db.executeQuery('SELECT COUNT(*) as count FROM users');
    const serviceCount = await db.executeQuery('SELECT COUNT(*) as count FROM services');
    const bookingCount = await db.executeQuery('SELECT COUNT(*) as count FROM bookings');
    
    // Get revenue statistics
    const totalRevenue = await db.executeQuery('SELECT SUM(totalPrice) as total FROM bookings WHERE status = ?', ['completed']);
    const pendingBookings = await db.executeQuery('SELECT COUNT(*) as count FROM bookings WHERE status = ?', ['pending']);
    const todayBookings = await db.executeQuery('SELECT COUNT(*) as count FROM bookings WHERE CAST(createdAt as DATE) = CAST(GETDATE() as DATE)');
    
    // Get popular services - SQL Server 2012 compatible
    const popularServices = await db.executeQuery(`
      SELECT TOP 5 s.name, COUNT(b.id) as bookingCount, SUM(b.totalPrice) as revenue
      FROM services s
      LEFT JOIN bookings b ON s.id = b.serviceId
      GROUP BY s.id, s.name
      ORDER BY bookingCount DESC
    `);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers: userCount[0].count,
          totalServices: serviceCount[0].count,
          totalBookings: bookingCount[0].count,
          totalRevenue: totalRevenue[0].total || 0,
          pendingBookings: pendingBookings[0].count,
          todayBookings: todayBookings[0].count
        },
        popularServices: popularServices
      }
    });

  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get admin statistics',
      error: error.message
    });
  }
});

// Get all users
router.get('/users', authenticateToken, async (req, res) => {
  try {
    const { role, isActive } = req.query;
    
    let query = 'SELECT id, name, email, phone, role, isActive, loyaltyPoints, createdAt FROM users WHERE 1=1';
    const params = [];
    
    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }
    
    if (isActive !== undefined) {
      query += ' AND isActive = ?';
      params.push(isActive === 'true' ? 1 : 0);
    }
    
    query += ' ORDER BY createdAt DESC';

    const users = await db.executeQuery(query, params);

    res.json({
      success: true,
      data: { users: users || [] }
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users',
      error: error.message
    });
  }
});

// Get all bookings with details
router.get('/bookings', authenticateToken, async (req, res) => {
  try {
    const bookings = await db.executeQuery(`
      SELECT 
        b.*,
        u.name as userName,
        u.email as userEmail,
        u.phone as userPhone,
        s.name as serviceName,
        s.price as servicePrice,
        s.duration as serviceDuration,
        barber.name as barberName
      FROM bookings b
      LEFT JOIN users u ON b.userId = u.id
      LEFT JOIN services s ON b.serviceId = s.id
      LEFT JOIN users barber ON b.barberId = barber.id
      ORDER BY b.createdAt DESC
    `);
    
    res.json({
      success: true,
      data: { bookings }
    });

  } catch (error) {
    console.error('Admin bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get bookings',
      error: error.message
    });
  }
});

// Update booking status
router.put('/bookings/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    await db.executeQuery(
      'UPDATE bookings SET status = ?, updatedAt = GETDATE() WHERE id = ?',
      [status, id]
    );

    res.json({
      success: true,
      message: 'Booking status updated successfully'
    });

  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking status',
      error: error.message
    });
  }
});

// Update user status
router.patch('/users/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    // Check if user exists
    const existingUsers = await db.executeQuery(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );

    if (!existingUsers || existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update user status
    await db.executeQuery(
      'UPDATE users SET isActive = ?, updatedAt = GETDATE() WHERE id = ?',
      [isActive ? 1 : 0, id]
    );

    res.json({
      success: true,
      message: 'User status updated successfully'
    });

  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status',
      error: error.message
    });
  }
});

// Get revenue analytics
router.get('/analytics/revenue', authenticateToken, async (req, res) => {
  try {
    // Daily revenue for last 7 days - SQL Server 2012 compatible
    const dailyRevenue = await db.executeQuery(`
      SELECT 
        CAST(createdAt as DATE) as date,
        SUM(totalPrice) as revenue,
        COUNT(*) as bookings
      FROM bookings 
      WHERE createdAt >= DATEADD(day, -7, GETDATE())
      AND status IN ('completed', 'confirmed')
      GROUP BY CAST(createdAt as DATE)
      ORDER BY date DESC
    `);

    // Monthly revenue for last 6 months
    const monthlyRevenue = await db.executeQuery(`
      SELECT 
        YEAR(createdAt) as year,
        MONTH(createdAt) as month,
        SUM(totalPrice) as revenue,
        COUNT(*) as bookings
      FROM bookings 
      WHERE createdAt >= DATEADD(month, -6, GETDATE())
      AND status IN ('completed', 'confirmed')
      GROUP BY YEAR(createdAt), MONTH(createdAt)
      ORDER BY year DESC, month DESC
    `);

    res.json({
      success: true,
      data: {
        dailyRevenue,
        monthlyRevenue
      }
    });

  } catch (error) {
    console.error('Revenue analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get revenue analytics',
      error: error.message
    });
  }
});

export default router;