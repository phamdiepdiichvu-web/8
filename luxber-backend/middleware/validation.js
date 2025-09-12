const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    
    next();
  };
};

const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.query);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({
        success: false,
        message: 'Query validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    
    next();
  };
};

const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({
        success: false,
        message: 'Parameter validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    
    next();
  };
};

// Common validation schemas
const schemas = {
  // Auth schemas
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  }),

  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().min(2).max(255).required(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).optional()
  }),

  // Customer schemas
  createCustomer: Joi.object({
    name: Joi.string().min(2).max(255).required(),
    email: Joi.string().email().optional(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).required(),
    address: Joi.string().max(500).optional(),
    date_of_birth: Joi.date().optional(),
    gender: Joi.string().valid('male', 'female', 'other').optional(),
    notes: Joi.string().optional()
  }),

  updateCustomer: Joi.object({
    name: Joi.string().min(2).max(255).optional(),
    email: Joi.string().email().optional(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).optional(),
    address: Joi.string().max(500).optional(),
    date_of_birth: Joi.date().optional(),
    gender: Joi.string().valid('male', 'female', 'other').optional(),
    notes: Joi.string().optional(),
    status: Joi.string().valid('active', 'inactive', 'vip').optional()
  }),

  // Service schemas
  createService: Joi.object({
    name: Joi.string().min(2).max(255).required(),
    description: Joi.string().optional(),
    price: Joi.number().positive().required(),
    duration: Joi.number().integer().positive().required(),
    category: Joi.string().min(2).max(100).required(),
    image_url: Joi.string().uri().optional(),
    is_active: Joi.boolean().optional()
  }),

  updateService: Joi.object({
    name: Joi.string().min(2).max(255).optional(),
    description: Joi.string().optional(),
    price: Joi.number().positive().optional(),
    duration: Joi.number().integer().positive().optional(),
    category: Joi.string().min(2).max(100).optional(),
    image_url: Joi.string().uri().optional(),
    is_active: Joi.boolean().optional()
  }),

  // Staff schemas
  createStaff: Joi.object({
    name: Joi.string().min(2).max(255).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).required(),
    position: Joi.string().min(2).max(100).required(),
    salary: Joi.number().positive().optional(),
    hire_date: Joi.date().required(),
    avatar: Joi.string().uri().optional(),
    skills: Joi.string().optional()
  }),

  updateStaff: Joi.object({
    name: Joi.string().min(2).max(255).optional(),
    email: Joi.string().email().optional(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).optional(),
    position: Joi.string().min(2).max(100).optional(),
    salary: Joi.number().positive().optional(),
    hire_date: Joi.date().optional(),
    avatar: Joi.string().uri().optional(),
    skills: Joi.string().optional(),
    is_active: Joi.boolean().optional()
  }),

  // Booking schemas
  createBooking: Joi.object({
    customer_id: Joi.number().integer().positive().required(),
    service_id: Joi.number().integer().positive().required(),
    staff_id: Joi.number().integer().positive().required(),
    appointment_date: Joi.date().required(),
    appointment_time: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
    notes: Joi.string().optional()
  }),

  updateBooking: Joi.object({
    customer_id: Joi.number().integer().positive().optional(),
    service_id: Joi.number().integer().positive().optional(),
    staff_id: Joi.number().integer().positive().optional(),
    appointment_date: Joi.date().optional(),
    appointment_time: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
    status: Joi.string().valid('pending', 'confirmed', 'in-progress', 'completed', 'cancelled').optional(),
    notes: Joi.string().optional()
  }),

  // Query schemas
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().optional(),
    sort_by: Joi.string().optional(),
    sort_order: Joi.string().valid('asc', 'desc').default('desc')
  }),

  // Parameter schemas
  idParam: Joi.object({
    id: Joi.number().integer().positive().required()
  })
};

// Specific validation middleware functions
const validateCustomer = validate(schemas.createCustomer);
const validateService = validate(schemas.createService);
const validateStaff = validate(schemas.createStaff);
const validateBooking = validate(schemas.createBooking);

module.exports = {
  validate,
  validateQuery,
  validateParams,
  schemas,
  validateCustomer,
  validateService,
  validateStaff,
  validateBooking
};