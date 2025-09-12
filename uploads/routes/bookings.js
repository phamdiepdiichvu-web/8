import express from 'express';
import { db } from '../config/database.js';

const router = express.Router();

// Get all bookings (with filters)
router.get('/', async (req, res) => {
  try {
    const { userId, status, date, barberId } = req.query;
    
    let query = `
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
      WHERE 1=1
    `;
    
    const params = [];
    
    if (userId) {
      query += ' AND b.userId = ?';
      params.push(userId);
    }
    
    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }
    
    if (date) {
      query += ' AND b.bookingDate = ?';
      params.push(date);
    }
    
    if (barberId) {
      query += ' AND b.barberId = ?';
      params.push(barberId);
    }
    
    query += ' ORDER BY b.bookingDate DESC, b.bookingTime DESC';

    const bookings = await db.executeQuery(query, params);

    res.json({
      success: true,
      data: { bookings: bookings || [] }
    });

  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get bookings',
      error: error.message
    });
  }
});

// Get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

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
      WHERE b.id = ?
    `, [id]);

    if (!bookings || bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: { booking: bookings[0] }
    });

  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get booking',
      error: error.message
    });
  }
});

// Create new booking
router.post('/', async (req, res) => {
  try {
    const { userId, serviceId, barberId, bookingDate, bookingTime, notes } = req.body;

    // Validate input
    if (!userId || !serviceId || !bookingDate || !bookingTime) {
      return res.status(400).json({
        success: false,
        message: 'User ID, service ID, booking date, and time are required'
      });
    }

    // Get service details for price calculation
    const services = await db.executeQuery(
      'SELECT * FROM services WHERE id = ? AND isActive = 1',
      [serviceId]
    );

    if (!services || services.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Service not found'
      });
    }

    const service = services[0];

    // Check if time slot is available
    const existingBookings = await db.executeQuery(
      'SELECT * FROM bookings WHERE bookingDate = ? AND bookingTime = ? AND barberId = ? AND status != ?',
      [bookingDate, bookingTime, barberId, 'cancelled']
    );

    if (existingBookings && existingBookings.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Time slot is already booked'
      });
    }

    // Generate booking ID
    const bookingId = `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Insert new booking
    await db.executeQuery(
      'INSERT INTO bookings (id, userId, serviceId, barberId, bookingDate, bookingTime, totalPrice, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [bookingId, userId, serviceId, barberId || null, bookingDate, bookingTime, service.price, notes || null, 'pending']
    );

    // Get the created booking with details
    const bookings = await db.executeQuery(`
      SELECT 
        b.*,
        u.name as userName,
        u.email as userEmail,
        s.name as serviceName,
        s.price as servicePrice,
        s.duration as serviceDuration,
        barber.name as barberName
      FROM bookings b
      LEFT JOIN users u ON b.userId = u.id
      LEFT JOIN services s ON b.serviceId = s.id
      LEFT JOIN users barber ON b.barberId = barber.id
      WHERE b.id = ?
    `, [bookingId]);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: { booking: bookings[0] }
    });

  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message
    });
  }
});

// Update booking status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    // Check if booking exists
    const existingBookings = await db.executeQuery(
      'SELECT * FROM bookings WHERE id = ?',
      [id]
    );

    if (!existingBookings || existingBookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Update booking status
    await db.executeQuery(
      'UPDATE bookings SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    // Get updated booking
    const bookings = await db.executeQuery(`
      SELECT 
        b.*,
        u.name as userName,
        u.email as userEmail,
        s.name as serviceName,
        s.price as servicePrice,
        barber.name as barberName
      FROM bookings b
      LEFT JOIN users u ON b.userId = u.id
      LEFT JOIN services s ON b.serviceId = s.id
      LEFT JOIN users barber ON b.barberId = barber.id
      WHERE b.id = ?
    `, [id]);

    res.json({
      success: true,
      message: 'Booking status updated successfully',
      data: { booking: bookings[0] }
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

// Delete booking
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if booking exists
    const existingBookings = await db.executeQuery(
      'SELECT * FROM bookings WHERE id = ?',
      [id]
    );

    if (!existingBookings || existingBookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Update booking status to cancelled instead of deleting
    await db.executeQuery(
      'UPDATE bookings SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      ['cancelled', id]
    );

    res.json({
      success: true,
      message: 'Booking cancelled successfully'
    });

  } catch (error) {
    console.error('Delete booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
      error: error.message
    });
  }
});

export default router;