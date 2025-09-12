import express from 'express';
import { db } from '../config/database.js';

const router = express.Router();

// Get all active services
router.get('/', async (req, res) => {
  try {
    const services = await db.executeQuery(
      'SELECT * FROM services WHERE isActive = 1 ORDER BY name'
    );

    res.json({
      success: true,
      data: { services: services || [] }
    });

  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get services',
      error: error.message
    });
  }
});

// Get service by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const services = await db.executeQuery(
      'SELECT * FROM services WHERE id = ? AND isActive = 1',
      [id]
    );

    if (!services || services.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    res.json({
      success: true,
      data: { service: services[0] }
    });

  } catch (error) {
    console.error('Get service error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get service',
      error: error.message
    });
  }
});

// Create new service (admin only)
router.post('/', async (req, res) => {
  try {
    const { name, description, price, duration, category } = req.body;

    // Validate input
    if (!name || !price || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Name, price, and duration are required'
      });
    }

    // Generate service ID
    const serviceId = `service-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Insert new service
    await db.executeQuery(
      'INSERT INTO services (id, name, description, price, duration, category) VALUES (?, ?, ?, ?, ?, ?)',
      [serviceId, name, description || null, price, duration, category || null]
    );

    // Get the created service
    const services = await db.executeQuery(
      'SELECT * FROM services WHERE id = ?',
      [serviceId]
    );

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: { service: services[0] }
    });

  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create service',
      error: error.message
    });
  }
});

// Update service (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, duration, category, isActive } = req.body;

    // Check if service exists
    const existingServices = await db.executeQuery(
      'SELECT * FROM services WHERE id = ?',
      [id]
    );

    if (!existingServices || existingServices.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    // Update service
    await db.executeQuery(
      'UPDATE services SET name = ?, description = ?, price = ?, duration = ?, category = ?, isActive = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [
        name || existingServices[0].name,
        description !== undefined ? description : existingServices[0].description,
        price || existingServices[0].price,
        duration || existingServices[0].duration,
        category !== undefined ? category : existingServices[0].category,
        isActive !== undefined ? isActive : existingServices[0].isActive,
        id
      ]
    );

    // Get updated service
    const services = await db.executeQuery(
      'SELECT * FROM services WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Service updated successfully',
      data: { service: services[0] }
    });

  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update service',
      error: error.message
    });
  }
});

// Delete service (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if service exists
    const existingServices = await db.executeQuery(
      'SELECT * FROM services WHERE id = ?',
      [id]
    );

    if (!existingServices || existingServices.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    // Soft delete (set isActive to 0)
    await db.executeQuery(
      'UPDATE services SET isActive = 0, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Service deleted successfully'
    });

  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete service',
      error: error.message
    });
  }
});

export default router;