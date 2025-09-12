const express = require('express');
const { database } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validate, validateQuery, validateParams, schemas } = require('../middleware/validation');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/bookings
// @desc    Get all bookings with pagination and search
// @access  Private
router.get('/', validateQuery(schemas.pagination), async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '', sort_by = 'appointment_date', sort_order = 'desc' } = req.query;
    const offset = (page - 1) * limit;

    // Build search condition
    let searchCondition = '';
    let searchParams = {};
    
    if (search) {
      searchCondition = `WHERE (c.name LIKE @search OR s.name LIKE @search OR st.name LIKE @search OR b.status LIKE @search)`;
      searchParams.search = `%${search}%`;
    }

    // Validate sort column
    const validSortColumns = ['appointment_date', 'appointment_time', 'status', 'total_amount', 'created_at'];
    const sortColumn = validSortColumns.includes(sort_by) ? `b.${sort_by}` : 'b.appointment_date';
    const sortDirection = sort_order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    // Get total count
    const countResult = await database.query(
      `SELECT COUNT(*) as total 
       FROM bookings b
       JOIN customers c ON b.customer_id = c.id
       JOIN services s ON b.service_id = s.id
       JOIN staff st ON b.staff_id = st.id
       ${searchCondition}`,
      searchParams
    );
    const total = countResult.recordset[0].total;

    // Get bookings with related data
    const result = await database.query(
      `SELECT 
        b.id, b.customer_id, b.service_id, b.staff_id,
        b.appointment_date, b.appointment_time, b.status, b.notes,
        b.total_amount, b.payment_status, b.created_at, b.updated_at,
        c.name as customer_name, c.phone as customer_phone,
        s.name as service_name, s.duration as service_duration,
        st.name as staff_name
       FROM bookings b
       JOIN customers c ON b.customer_id = c.id
       JOIN services s ON b.service_id = s.id
       JOIN staff st ON b.staff_id = st.id
       ${searchCondition}
       ORDER BY ${sortColumn} ${sortDirection}, b.appointment_time ${sortDirection}
       OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`,
      {
        ...searchParams,
        offset: parseInt(offset),
        limit: parseInt(limit)
      }
    );

    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        bookings: result.recordset,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total_items: total,
          total_pages: totalPages,
          has_next: page < totalPages,
          has_prev: page > 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Private
router.get('/:id', validateParams(schemas.idParam), async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await database.query(
      `SELECT 
        b.id, b.customer_id, b.service_id, b.staff_id,
        b.appointment_date, b.appointment_time, b.status, b.notes,
        b.total_amount, b.payment_status, b.created_at, b.updated_at,
        c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
        s.name as service_name, s.description as service_description, 
        s.price as service_price, s.duration as service_duration,
        st.name as staff_name, st.position as staff_position
       FROM bookings b
       JOIN customers c ON b.customer_id = c.id
       JOIN services s ON b.service_id = s.id
       JOIN staff st ON b.staff_id = st.id
       WHERE b.id = @id`,
      { id }
    );

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Get payment history for this booking
    const paymentsResult = await database.query(
      `SELECT id, amount, payment_method, payment_date, transaction_id, status, notes
       FROM payments 
       WHERE booking_id = @id
       ORDER BY payment_date DESC`,
      { id }
    );

    res.json({
      success: true,
      data: {
        booking: result.recordset[0],
        payments: paymentsResult.recordset
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Private
router.post('/', validate(schemas.createBooking), async (req, res, next) => {
  try {
    const { customer_id, service_id, staff_id, appointment_date, appointment_time, notes } = req.body;

    // Validate customer exists
    const customerCheck = await database.query(
      'SELECT id FROM customers WHERE id = @customerId AND status = \'active\'',
      { customerId: customer_id }
    );

    if (customerCheck.recordset.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Customer not found or inactive'
      });
    }

    // Validate service exists and is active
    const serviceCheck = await database.query(
      'SELECT id, price FROM services WHERE id = @serviceId AND is_active = 1',
      { serviceId: service_id }
    );

    if (serviceCheck.recordset.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Service not found or inactive'
      });
    }

    // Validate staff exists and is active
    const staffCheck = await database.query(
      'SELECT id FROM staff WHERE id = @staffId AND is_active = 1',
      { staffId: staff_id }
    );

    if (staffCheck.recordset.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Staff member not found or inactive'
      });
    }

    // Check for scheduling conflicts
    const conflictCheck = await database.query(
      `SELECT id FROM bookings 
       WHERE staff_id = @staffId 
       AND appointment_date = @appointmentDate 
       AND appointment_time = @appointmentTime 
       AND status NOT IN ('cancelled', 'completed')`,
      {
        staffId: staff_id,
        appointmentDate: appointment_date,
        appointmentTime: appointment_time
      }
    );

    if (conflictCheck.recordset.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Staff member is already booked at this time'
      });
    }

    // Get service price for total amount
    const servicePrice = serviceCheck.recordset[0].price;

    // Create booking
    const result = await database.query(
      `INSERT INTO bookings (customer_id, service_id, staff_id, appointment_date, appointment_time, notes, total_amount, status, payment_status)
       OUTPUT INSERTED.*
       VALUES (@customerId, @serviceId, @staffId, @appointmentDate, @appointmentTime, @notes, @totalAmount, 'pending', 'pending')`,
      {
        customerId: customer_id,
        serviceId: service_id,
        staffId: staff_id,
        appointmentDate: appointment_date,
        appointmentTime: appointment_time,
        notes: notes || null,
        totalAmount: servicePrice
      }
    );

    // Get booking with related data
    const bookingWithDetails = await database.query(
      `SELECT 
        b.id, b.customer_id, b.service_id, b.staff_id,
        b.appointment_date, b.appointment_time, b.status, b.notes,
        b.total_amount, b.payment_status, b.created_at,
        c.name as customer_name, s.name as service_name, st.name as staff_name
       FROM bookings b
       JOIN customers c ON b.customer_id = c.id
       JOIN services s ON b.service_id = s.id
       JOIN staff st ON b.staff_id = st.id
       WHERE b.id = @bookingId`,
      { bookingId: result.recordset[0].id }
    );

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: {
        booking: bookingWithDetails.recordset[0]
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/bookings/:id
// @desc    Update booking
// @access  Private
router.put('/:id', validateParams(schemas.idParam), validate(schemas.updateBooking), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { customer_id, service_id, staff_id, appointment_date, appointment_time, status, notes } = req.body;

    // Check if booking exists
    const existingBooking = await database.query(
      'SELECT id, status FROM bookings WHERE id = @id',
      { id }
    );

    if (existingBooking.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Don't allow updates to completed or cancelled bookings unless changing status
    const currentStatus = existingBooking.recordset[0].status;
    if ((currentStatus === 'completed' || currentStatus === 'cancelled') && !status) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update completed or cancelled bookings'
      });
    }

    // Validate entities if being updated
    if (customer_id) {
      const customerCheck = await database.query(
        'SELECT id FROM customers WHERE id = @customerId AND status = \'active\'',
        { customerId: customer_id }
      );

      if (customerCheck.recordset.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Customer not found or inactive'
        });
      }
    }

    if (service_id) {
      const serviceCheck = await database.query(
        'SELECT id, price FROM services WHERE id = @serviceId AND is_active = 1',
        { serviceId: service_id }
      );

      if (serviceCheck.recordset.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Service not found or inactive'
        });
      }
    }

    if (staff_id) {
      const staffCheck = await database.query(
        'SELECT id FROM staff WHERE id = @staffId AND is_active = 1',
        { staffId: staff_id }
      );

      if (staffCheck.recordset.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Staff member not found or inactive'
        });
      }
    }

    // Check for scheduling conflicts if date/time/staff is being updated
    if ((staff_id || appointment_date || appointment_time)) {
      const conflictCheck = await database.query(
        `SELECT id FROM bookings 
         WHERE staff_id = COALESCE(@staffId, staff_id)
         AND appointment_date = COALESCE(@appointmentDate, appointment_date)
         AND appointment_time = COALESCE(@appointmentTime, appointment_time)
         AND status NOT IN ('cancelled', 'completed')
         AND id != @id`,
        {
          staffId: staff_id,
          appointmentDate: appointment_date,
          appointmentTime: appointment_time,
          id
        }
      );

      if (conflictCheck.recordset.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Staff member is already booked at this time'
        });
      }
    }

    // Build update query dynamically
    const updateFields = [];
    const updateParams = { id };

    if (customer_id !== undefined) {
      updateFields.push('customer_id = @customerId');
      updateParams.customerId = customer_id;
    }
    if (service_id !== undefined) {
      updateFields.push('service_id = @serviceId');
      updateParams.serviceId = service_id;
      
      // Update total amount based on new service price
      const servicePrice = await database.query(
        'SELECT price FROM services WHERE id = @serviceId',
        { serviceId: service_id }
      );
      updateFields.push('total_amount = @totalAmount');
      updateParams.totalAmount = servicePrice.recordset[0].price;
    }
    if (staff_id !== undefined) {
      updateFields.push('staff_id = @staffId');
      updateParams.staffId = staff_id;
    }
    if (appointment_date !== undefined) {
      updateFields.push('appointment_date = @appointmentDate');
      updateParams.appointmentDate = appointment_date;
    }
    if (appointment_time !== undefined) {
      updateFields.push('appointment_time = @appointmentTime');
      updateParams.appointmentTime = appointment_time;
    }
    if (status !== undefined) {
      updateFields.push('status = @status');
      updateParams.status = status;
    }
    if (notes !== undefined) {
      updateFields.push('notes = @notes');
      updateParams.notes = notes;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateFields.push('updated_at = GETDATE()');

    // Update booking
    await database.query(
      `UPDATE bookings 
       SET ${updateFields.join(', ')}
       WHERE id = @id`,
      updateParams
    );

    // Get updated booking with related data
    const updatedBooking = await database.query(
      `SELECT 
        b.id, b.customer_id, b.service_id, b.staff_id,
        b.appointment_date, b.appointment_time, b.status, b.notes,
        b.total_amount, b.payment_status, b.created_at, b.updated_at,
        c.name as customer_name, s.name as service_name, st.name as staff_name
       FROM bookings b
       JOIN customers c ON b.customer_id = c.id
       JOIN services s ON b.service_id = s.id
       JOIN staff st ON b.staff_id = st.id
       WHERE b.id = @id`,
      { id }
    );

    res.json({
      success: true,
      message: 'Booking updated successfully',
      data: {
        booking: updatedBooking.recordset[0]
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/bookings/:id
// @desc    Cancel/Delete booking
// @access  Private
router.delete('/:id', validateParams(schemas.idParam), async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if booking exists
    const existingBooking = await database.query(
      'SELECT id, status FROM bookings WHERE id = @id',
      { id }
    );

    if (existingBooking.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const currentStatus = existingBooking.recordset[0].status;

    // If booking is completed, don't allow deletion
    if (currentStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete completed bookings'
      });
    }

    // Check if booking has payments
    const paymentsCheck = await database.query(
      'SELECT COUNT(*) as count FROM payments WHERE booking_id = @id AND status = \'completed\'',
      { id }
    );

    if (paymentsCheck.recordset[0].count > 0) {
      // If there are payments, just cancel the booking
      await database.query(
        'UPDATE bookings SET status = \'cancelled\', updated_at = GETDATE() WHERE id = @id',
        { id }
      );

      return res.json({
        success: true,
        message: 'Booking cancelled successfully (payments exist)'
      });
    } else {
      // If no payments, delete the booking
      await database.query('DELETE FROM bookings WHERE id = @id', { id });

      return res.json({
        success: true,
        message: 'Booking deleted successfully'
      });
    }
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/bookings/stats/overview
// @desc    Get booking statistics
// @access  Private
router.get('/stats/overview', async (req, res, next) => {
  try {
    const stats = await database.query(`
      SELECT 
        COUNT(*) as total_bookings,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_bookings,
        COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_bookings,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_bookings,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_bookings,
        COUNT(CASE WHEN CAST(appointment_date as DATE) = CAST(GETDATE() as DATE) THEN 1 END) as today_bookings,
        SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) as total_revenue,
        AVG(CASE WHEN status = 'completed' THEN CAST(total_amount as FLOAT) END) as average_booking_value
      FROM bookings
    `);

    // Get upcoming bookings
    const upcomingBookings = await database.query(`
      SELECT TOP 5
        b.id, b.appointment_date, b.appointment_time, b.status,
        c.name as customer_name, s.name as service_name, st.name as staff_name
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      JOIN services s ON b.service_id = s.id
      JOIN staff st ON b.staff_id = st.id
      WHERE b.appointment_date >= CAST(GETDATE() as DATE)
      AND b.status IN ('pending', 'confirmed')
      ORDER BY b.appointment_date ASC, b.appointment_time ASC
    `);

    res.json({
      success: true,
      data: {
        stats: stats.recordset[0],
        upcoming_bookings: upcomingBookings.recordset
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/bookings/calendar/:date
// @desc    Get bookings for specific date
// @access  Private
router.get('/calendar/:date', async (req, res, next) => {
  try {
    const { date } = req.params;

    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD'
      });
    }

    const result = await database.query(
      `SELECT 
        b.id, b.appointment_time, b.status, b.total_amount,
        c.name as customer_name, c.phone as customer_phone,
        s.name as service_name, s.duration as service_duration,
        st.name as staff_name, st.id as staff_id
       FROM bookings b
       JOIN customers c ON b.customer_id = c.id
       JOIN services s ON b.service_id = s.id
       JOIN staff st ON b.staff_id = st.id
       WHERE b.appointment_date = @date
       ORDER BY b.appointment_time ASC, st.name ASC`,
      { date }
    );

    res.json({
      success: true,
      data: {
        date,
        bookings: result.recordset
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;