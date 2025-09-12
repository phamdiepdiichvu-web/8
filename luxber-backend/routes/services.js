const express = require('express');
const router = express.Router();
const { database } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateService } = require('../middleware/validation');

// Get all services with pagination
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const pool = await database.getConnection();
    
    // Get total count
    const countResult = await pool.request()
      .query('SELECT COUNT(*) as total FROM services WHERE is_active = 1');
    const total = countResult.recordset[0].total;

    // Get services with pagination
    const result = await pool.request()
      .input('offset', offset)
      .input('limit', limit)
      .query(`
        SELECT 
          id, name, description, price, duration, category, 
          is_active, image_url, created_at, updated_at
        FROM services 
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
    console.error('Get services error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách dịch vụ'
    });
  }
});

// Get service by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('id', id)
      .query(`
        SELECT 
          id, name, description, price, duration, category, 
          is_active, image_url, created_at, updated_at
        FROM services 
        WHERE id = @id AND is_active = 1
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dịch vụ'
      });
    }

    res.json({
      success: true,
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Get service error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải thông tin dịch vụ'
    });
  }
});

// Create new service
router.post('/', authenticateToken, validateService, async (req, res) => {
  try {
    const { name, description, price, duration, category, image_url } = req.body;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('name', name)
      .input('description', description)
      .input('price', price)
      .input('duration', duration)
      .input('category', category)
      .input('image_url', image_url || null)
      .query(`
        INSERT INTO services (name, description, price, duration, category, image_url, is_active)
        OUTPUT INSERTED.*
        VALUES (@name, @description, @price, @duration, @category, @image_url, 1)
      `);

    res.status(201).json({
      success: true,
      message: 'Tạo dịch vụ thành công',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Create service error:', error);
    
    if (error.number === 2627) { // Unique constraint violation
      return res.status(400).json({
        success: false,
        message: 'Tên dịch vụ đã tồn tại'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Không thể tạo dịch vụ'
    });
  }
});

// Update service
router.put('/:id', authenticateToken, validateService, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, duration, category, image_url } = req.body;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('id', id)
      .input('name', name)
      .input('description', description)
      .input('price', price)
      .input('duration', duration)
      .input('category', category)
      .input('image_url', image_url || null)
      .query(`
        UPDATE services 
        SET name = @name, description = @description, price = @price, 
            duration = @duration, category = @category, image_url = @image_url,
            updated_at = GETDATE()
        OUTPUT INSERTED.*
        WHERE id = @id AND is_active = 1
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dịch vụ'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật dịch vụ thành công',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Update service error:', error);
    
    if (error.number === 2627) { // Unique constraint violation
      return res.status(400).json({
        success: false,
        message: 'Tên dịch vụ đã tồn tại'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Không thể cập nhật dịch vụ'
    });
  }
});

// Delete service (soft delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await database.getConnection();
    
    // Check if service is being used in bookings
    const bookingCheck = await pool.request()
      .input('service_id', id)
      .query('SELECT COUNT(*) as count FROM bookings WHERE service_id = @service_id');
    
    if (bookingCheck.recordset[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa dịch vụ đang được sử dụng trong đặt lịch'
      });
    }
    
    const result = await pool.request()
      .input('id', id)
      .query(`
        UPDATE services 
        SET is_active = 0, updated_at = GETDATE()
        WHERE id = @id AND is_active = 1
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dịch vụ'
      });
    }

    res.json({
      success: true,
      message: 'Xóa dịch vụ thành công'
    });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể xóa dịch vụ'
    });
  }
});

// Get services by category
router.get('/category/:category', authenticateToken, async (req, res) => {
  try {
    const { category } = req.params;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('category', category)
      .query(`
        SELECT 
          id, name, description, price, duration, category, 
          is_active, image_url, created_at, updated_at
        FROM services 
        WHERE category = @category AND is_active = 1
        ORDER BY name
      `);

    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Get services by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách dịch vụ theo danh mục'
    });
  }
});

// Search services
router.get('/search/:query', authenticateToken, async (req, res) => {
  try {
    const { query } = req.params;
    const pool = await database.getConnection();
    
    const result = await pool.request()
      .input('query', `%${query}%`)
      .query(`
        SELECT 
          id, name, description, price, duration, category, 
          is_active, image_url, created_at, updated_at
        FROM services 
        WHERE (name LIKE @query OR description LIKE @query OR category LIKE @query) 
        AND is_active = 1
        ORDER BY name
      `);

    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Search services error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tìm kiếm dịch vụ'
    });
  }
});

module.exports = router;