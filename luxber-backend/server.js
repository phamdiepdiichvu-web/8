const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

// Import database
const { database } = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const serviceRoutes = require('./routes/services');
const staffRoutes = require('./routes/staff');
const bookingRoutes = require('./routes/bookings');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX || 100), // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174',
    'https://i1qol-03c72f5415cc40238b346f0e3283cb88-preview.app.mgx.dev'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const dbStatus = database.isConnected() ? 'connected' : 'disconnected';
  const dbTest = await database.testConnection();
  
  res.json({
    success: true,
    message: 'LuxBer API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    database: {
      status: dbStatus,
      test: dbTest ? 'passed' : 'failed',
      server: process.env.DB_SERVER,
      database: process.env.DB_NAME
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global Error Handler:', error);
  
  // SQL Server errors
  if (error.code) {
    switch (error.code) {
      case 'ELOGIN':
        return res.status(500).json({
          success: false,
          message: 'Database authentication failed'
        });
      case 'ETIMEOUT':
        return res.status(500).json({
          success: false,
          message: 'Database connection timeout'
        });
      case 'EREQUEST':
        return res.status(400).json({
          success: false,
          message: 'Invalid database request'
        });
      default:
        return res.status(500).json({
          success: false,
          message: 'Database error occurred'
        });
    }
  }

  // Default error response
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Start server with database connection
const startServer = async () => {
  try {
    console.log('🚀 Starting LuxBer API Server...');
    
    // Connect to database
    await database.connect();
    
    // Test database connection
    const testResult = await database.testConnection();
    if (!testResult) {
      console.warn('⚠️ Database test failed, but server will continue...');
    }
    
    // Start server
    app.listen(PORT, () => {
      console.log(`
🚀 LuxBer API Server is running!
📍 Port: ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
🔗 Health Check: http://localhost:${PORT}/api/health
📚 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}
🗄️  Database: ${database.isConnected() ? '✅ Connected' : '❌ Disconnected'}
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await database.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down server...');
  await database.disconnect();
  process.exit(0);
});

startServer();

module.exports = app;