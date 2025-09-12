const express = require('express');
const router = express.Router();
const { database } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateStaff } = require('../middleware/validation');

// Get all staff with pagination
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const pool = await database.getConnection();
    
    // Get total count
    const countResult = await pool.request()
      .query('SELECT COUNT(*) as total FROM staff WHERE is_active = 1');
    const total = countResult.recordset[0].total;

    // Get staff with pagination
    const result = await pool.request()
      .input('offset', offset)
      .input('limit', limit)
      .query(`
        SELECT 
          id, name, email, phone, position, salary, hire_date,
          is_active, avatar, skills, created_at, updated_at
        FROM staff 
        WHERE is_active = 1
        ORDER BY created_at DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    res.json({
      success: true,
      data: result.recordset,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách nhân viên'
    });
  }
});

// Get staff by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('id', id)
      .query(`
        SELECT 
          id, name, email, phone, position, salary, hire_date,
          is_active, avatar, skills, created_at, updated_at
        FROM staff 
        WHERE id = @id AND is_active = 1
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy nhân viên'
      });
    }

    res.json({
      success: true,
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Get staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải thông tin nhân viên'
    });
  }
});

// Create new staff
router.post('/', authenticateToken, validateStaff, async (req, res) => {
  try {
    const { name, email, phone, position, salary, hire_date, avatar, skills } = req.body;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('name', name)
      .input('email', email)
      .input('phone', phone)
      .input('position', position)
      .input('salary', salary)
      .input('hire_date', hire_date)
      .input('avatar', avatar || null)
      .input('skills', skills || null)
      .query(`
        INSERT INTO staff (name, email, phone, position, salary, hire_date, avatar, skills, is_active)
        OUTPUT INSERTED.*
        VALUES (@name, @email, @phone, @position, @salary, @hire_date, @avatar, @skills, 1)
      `);

    res.status(201).json({
      success: true,
      message: 'Tạo nhân viên thành công',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Create staff error:', error);
    
    if (error.number === 2627) { // Unique constraint violation
      return res.status(400).json({
        success: false,
        message: 'Email hoặc số điện thoại đã tồn tại'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Không thể tạo nhân viên'
    });
  }
});

// Update staff
router.put('/:id', authenticateToken, validateStaff, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, position, salary, hire_date, avatar, skills } = req.body;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('id', id)
      .input('name', name)
      .input('email', email)
      .input('phone', phone)
      .input('position', position)
      .input('salary', salary)
      .input('hire_date', hire_date)
      .input('avatar', avatar || null)
      .input('skills', skills || null)
      .query(`
        UPDATE staff 
        SET name = @name, email = @email, phone = @phone, 
            position = @position, salary = @salary, hire_date = @hire_date,
            avatar = @avatar, skills = @skills, updated_at = GETDATE()
        OUTPUT INSERTED.*
        WHERE id = @id AND is_active = 1
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy nhân viên'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật nhân viên thành công',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Update staff error:', error);
    
    if (error.number === 2627) { // Unique constraint violation
      return res.status(400).json({
        success: false,
        message: 'Email hoặc số điện thoại đã tồn tại'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Không thể cập nhật nhân viên'
    });
  }
});

// Delete staff (soft delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await database.getConnection();
    
    // Check if staff is assigned to bookings
    const bookingCheck = await pool.request()
      .input('staff_id', id)
      .query('SELECT COUNT(*) as count FROM bookings WHERE staff_id = @staff_id');
    
    if (bookingCheck.recordset[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa nhân viên đang có lịch đặt'
      });
    }
    
    const result = await pool.request()
      .input('id', id)
      .query(`
        UPDATE staff 
        SET is_active = 0, updated_at = GETDATE()
        WHERE id = @id AND is_active = 1
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy nhân viên'
      });
    }

    res.json({
      success: true,
      message: 'Xóa nhân viên thành công'
    });
  } catch (error) {
    console.error('Delete staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể xóa nhân viên'
    });
  }
});

// Get staff by position
router.get('/position/:position', authenticateToken, async (req, res) => {
  try {
    const { position } = req.params;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('position', position)
      .query(`
        SELECT 
          id, name, email, phone, position, salary, hire_date,
          is_active, avatar, skills, created_at, updated_at
        FROM staff 
        WHERE position = @position AND is_active = 1
        ORDER BY name
      `);

    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Get staff by position error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách nhân viên theo vị trí'
    });
  }
});

// Search staff
router.get('/search/:query', authenticateToken, async (req, res) => {
  try {
    const { query } = req.params;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('query', `%${query}%`)
      .query(`
        SELECT 
          id, name, email, phone, position, salary, hire_date,
          is_active, avatar, skills, created_at, updated_at
        FROM staff 
        WHERE (name LIKE @query OR email LIKE @query OR phone LIKE @query OR position LIKE @query) 
        AND is_active = 1
        ORDER BY name
      `);

    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Search staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tìm kiếm nhân viên'
    });
  }
});

// Get staff performance/stats
router.get('/:id/stats', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('staff_id', id)
      .query(`
        SELECT 
          COUNT(*) as total_bookings,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_bookings,
          COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_bookings,
          ISNULL(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as total_revenue,
          ISNULL(AVG(CASE WHEN status = 'completed' THEN total_amount ELSE NULL END), 0) as avg_booking_value
        FROM bookings 
        WHERE staff_id = @staff_id
      `);

    res.json({
      success: true,
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Get staff stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải thống kê nhân viên'
    });
  }
});

module.exports = router;