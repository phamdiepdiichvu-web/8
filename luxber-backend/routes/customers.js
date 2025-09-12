const express = require('express');
const { database } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validate, validateQuery, validateParams, schemas } = require('../middleware/validation');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/customers
// @desc    Get all customers with pagination and search
// @access  Private
router.get('/', validateQuery(schemas.pagination), async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', sort_by = 'created_at', sort_order = 'desc' } = req.query;
    const offset = (page - 1) * limit;

    // Build search condition
    let searchCondition = '';
    let searchParams = {};
    
    if (search) {
      searchCondition = `WHERE (name LIKE @search OR email LIKE @search OR phone LIKE @search)`;
      searchParams.search = `%${search}%`;
    }

    // Get total count
    const countResult = await database.query(
      `SELECT COUNT(*) as total FROM customers ${searchCondition}`,
      searchParams
    );
    const total = countResult.recordset[0].total;

    // Get customers
    const result = await database.query(`
      SELECT 
        id, name, email, phone, address, date_of_birth, gender, notes,
        total_visits, total_spent, last_visit, status, created_at, updated_at
      FROM customers 
      ${searchCondition}
      ORDER BY ${sort_by} ${sort_order.toUpperCase()}
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `, {
      ...searchParams,
      offset: parseInt(offset),
      limit: parseInt(limit)
    });

    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        data: result.recordset,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages
        }
      }
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customers'
    });
  }
});

// @route   GET /api/customers/:id
// @desc    Get customer by ID
// @access  Private
router.get('/:id', validateParams(schemas.idParam), async (req, res) => {
  try {
    const { id } = req.params;

    const result = await database.query(`
      SELECT 
        id, name, email, phone, address, date_of_birth, gender, notes,
        total_visits, total_spent, last_visit, status, created_at, updated_at
      FROM customers 
      WHERE id = @id
    `, { id });

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.json({
      success: true,
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer'
    });
  }
});

// @route   POST /api/customers
// @desc    Create new customer
// @access  Private
router.post('/', validate(schemas.createCustomer), async (req, res) => {
  try {
    const { name, email, phone, address, date_of_birth, gender, notes } = req.body;

    // Check if email already exists (if provided)
    if (email) {
      const existingCustomer = await database.query(
        'SELECT id FROM customers WHERE email = @email',
        { email }
      );

      if (existingCustomer.recordset.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Customer with this email already exists'
        });
      }
    }

    // Create customer
    const result = await database.query(`
      INSERT INTO customers (name, email, phone, address, date_of_birth, gender, notes, created_at, updated_at)
      OUTPUT INSERTED.*
      VALUES (@name, @email, @phone, @address, @date_of_birth, @gender, @notes, GETDATE(), GETDATE())
    `, {
      name,
      email: email || null,
      phone,
      address: address || null,
      date_of_birth: date_of_birth || null,
      gender: gender || null,
      notes: notes || null
    });

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create customer'
    });
  }
});

// @route   PUT /api/customers/:id
// @desc    Update customer
// @access  Private
router.put('/:id', validateParams(schemas.idParam), validate(schemas.updateCustomer), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if customer exists
    const existingCustomer = await database.query(
      'SELECT id FROM customers WHERE id = @id',
      { id }
    );

    if (existingCustomer.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Check if email already exists (if being updated)
    if (updates.email) {
      const emailCheck = await database.query(
        'SELECT id FROM customers WHERE email = @email AND id != @id',
        { email: updates.email, id }
      );

      if (emailCheck.recordset.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Customer with this email already exists'
        });
      }
    }

    // Build update query dynamically
    const updateFields = [];
    const updateParams = { id };

    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        updateFields.push(`${key} = @${key}`);
        updateParams[key] = updates[key];
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      });
    }

    updateFields.push('updated_at = GETDATE()');

    const result = await database.query(`
      UPDATE customers 
      SET ${updateFields.join(', ')}
      OUTPUT INSERTED.*
      WHERE id = @id
    `, updateParams);

    res.json({
      success: true,
      message: 'Customer updated successfully',
      data: result.recordset[0]
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update customer'
    });
  }
});

// @route   DELETE /api/customers/:id
// @desc    Delete customer
// @access  Private
router.delete('/:id', validateParams(schemas.idParam), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if customer has bookings
    const bookingsCheck = await database.query(
      'SELECT COUNT(*) as count FROM bookings WHERE customer_id = @id',
      { id }
    );

    if (bookingsCheck.recordset[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete customer with existing bookings'
      });
    }

    // Delete customer
    const result = await database.query(
      'DELETE FROM customers WHERE id = @id',
      { id }
    );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete customer'
    });
  }
});

// @route   GET /api/customers/:id/bookings
// @desc    Get customer's booking history
// @access  Private
router.get('/:id/bookings', validateParams(schemas.idParam), async (req, res) => {
  try {
    const { id } = req.params;

    const result = await database.query(`
      SELECT 
        b.id, b.appointment_date, b.appointment_time, b.status, b.total_amount, b.notes,
        s.name as service_name, s.duration,
        st.name as staff_name,
        b.created_at
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      JOIN staff st ON b.staff_id = st.id
      WHERE b.customer_id = @id
      ORDER BY b.appointment_date DESC, b.appointment_time DESC
    `, { id });

    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Get customer bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer bookings'
    });
  }
});

module.exports = router;