const express = require('express');
const { database } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/dashboard/overview
// @desc    Get dashboard overview statistics
// @access  Private
router.get('/overview', async (req, res, next) => {
  try {
    // Get basic counts
    const basicStats = await database.query(`
      SELECT 
        (SELECT COUNT(*) FROM customers WHERE status = 'active') as total_customers,
        (SELECT COUNT(*) FROM services WHERE is_active = 1) as total_services,
        (SELECT COUNT(*) FROM staff WHERE is_active = 1) as total_staff,
        (SELECT COUNT(*) FROM bookings WHERE CAST(appointment_date as DATE) = CAST(GETDATE() as DATE)) as today_bookings
    `);

    // Get revenue statistics
    const revenueStats = await database.query(`
      SELECT 
        SUM(CASE WHEN status = 'completed' AND CAST(appointment_date as DATE) = CAST(GETDATE() as DATE) THEN total_amount ELSE 0 END) as today_revenue,
        SUM(CASE WHEN status = 'completed' AND DATEPART(month, appointment_date) = DATEPART(month, GETDATE()) AND DATEPART(year, appointment_date) = DATEPART(year, GETDATE()) THEN total_amount ELSE 0 END) as month_revenue,
        SUM(CASE WHEN status = 'completed' AND DATEPART(year, appointment_date) = DATEPART(year, GETDATE()) THEN total_amount ELSE 0 END) as year_revenue,
        AVG(CASE WHEN status = 'completed' THEN CAST(total_amount as FLOAT) END) as average_booking_value
      FROM bookings
    `);

    // Get booking status distribution
    const bookingStats = await database.query(`
      SELECT 
        status,
        COUNT(*) as count
      FROM bookings
      WHERE appointment_date >= DATEADD(day, -30, GETDATE())
      GROUP BY status
    `);

    // Get customer growth (new customers per month for last 6 months)
    const customerGrowth = await database.query(`
      SELECT 
        DATEPART(year, created_at) as year,
        DATEPART(month, created_at) as month,
        COUNT(*) as new_customers
      FROM customers
      WHERE created_at >= DATEADD(month, -6, GETDATE())
      GROUP BY DATEPART(year, created_at), DATEPART(month, created_at)
      ORDER BY year, month
    `);

    res.json({
      success: true,
      data: {
        basic_stats: basicStats.recordset[0],
        revenue_stats: revenueStats.recordset[0],
        booking_status_distribution: bookingStats.recordset,
        customer_growth: customerGrowth.recordset
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/dashboard/revenue
// @desc    Get revenue analytics
// @access  Private
router.get('/revenue', async (req, res, next) => {
  try {
    const { period = 'month' } = req.query;

    let dateGrouping, dateFilter;
    
    switch (period) {
      case 'week':
        dateGrouping = `DATEPART(year, appointment_date), DATEPART(week, appointment_date)`;
        dateFilter = `appointment_date >= DATEADD(week, -12, GETDATE())`;
        break;
      case 'year':
        dateGrouping = `DATEPART(year, appointment_date)`;
        dateFilter = `appointment_date >= DATEADD(year, -3, GETDATE())`;
        break;
      case 'month':
      default:
        dateGrouping = `DATEPART(year, appointment_date), DATEPART(month, appointment_date)`;
        dateFilter = `appointment_date >= DATEADD(month, -12, GETDATE())`;
        break;
    }

    // Revenue by period
    const revenueByPeriod = await database.query(`
      SELECT 
        ${dateGrouping} as period_year, 
        ${period === 'month' ? 'DATEPART(month, appointment_date)' : period === 'week' ? 'DATEPART(week, appointment_date)' : 'NULL'} as period_value,
        SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) as revenue,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_bookings,
        COUNT(*) as total_bookings
      FROM bookings
      WHERE ${dateFilter}
      GROUP BY ${dateGrouping}
      ORDER BY period_year, ${period === 'year' ? '1' : 'period_value'}
    `);

    // Revenue by service category
    const revenueByCategory = await database.query(`
      SELECT 
        s.category,
        SUM(CASE WHEN b.status = 'completed' THEN b.total_amount ELSE 0 END) as revenue,
        COUNT(CASE WHEN b.status = 'completed' THEN 1 END) as bookings,
        AVG(CASE WHEN b.status = 'completed' THEN CAST(b.total_amount as FLOAT) END) as avg_value
      FROM services s
      LEFT JOIN bookings b ON s.id = b.service_id
      WHERE s.is_active = 1
      GROUP BY s.category
      ORDER BY revenue DESC
    `);

    // Top revenue generating services
    const topServices = await database.query(`
      SELECT TOP 10
        s.name,
        s.category,
        s.price,
        SUM(CASE WHEN b.status = 'completed' THEN b.total_amount ELSE 0 END) as total_revenue,
        COUNT(CASE WHEN b.status = 'completed' THEN 1 END) as completed_bookings
      FROM services s
      LEFT JOIN bookings b ON s.id = b.service_id
      WHERE s.is_active = 1
      GROUP BY s.id, s.name, s.category, s.price
      ORDER BY total_revenue DESC
    `);

    res.json({
      success: true,
      data: {
        period,
        revenue_by_period: revenueByPeriod.recordset,
        revenue_by_category: revenueByCategory.recordset,
        top_services: topServices.recordset
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/dashboard/staff-performance
// @desc    Get staff performance analytics
// @access  Private
router.get('/staff-performance', async (req, res, next) => {
  try {
    // Staff performance metrics
    const staffPerformance = await database.query(`
      SELECT 
        s.id,
        s.name,
        s.position,
        COUNT(b.id) as total_bookings,
        COUNT(CASE WHEN b.status = 'completed' THEN 1 END) as completed_bookings,
        SUM(CASE WHEN b.status = 'completed' THEN b.total_amount ELSE 0 END) as total_revenue,
        AVG(CASE WHEN b.status = 'completed' THEN CAST(b.total_amount as FLOAT) END) as avg_booking_value,
        COUNT(CASE WHEN CAST(b.appointment_date as DATE) = CAST(GETDATE() as DATE) THEN 1 END) as today_bookings,
        COUNT(CASE WHEN DATEPART(month, b.appointment_date) = DATEPART(month, GETDATE()) AND DATEPART(year, b.appointment_date) = DATEPART(year, GETDATE()) THEN 1 END) as month_bookings,
        AVG(CASE WHEN r.rating IS NOT NULL THEN CAST(r.rating as FLOAT) END) as avg_rating,
        COUNT(r.id) as total_reviews
      FROM staff s
      LEFT JOIN bookings b ON s.id = b.staff_id
      LEFT JOIN reviews r ON s.id = r.staff_id
      WHERE s.is_active = 1
      GROUP BY s.id, s.name, s.position
      ORDER BY total_revenue DESC
    `);

    // Staff workload by day of week
    const workloadByDay = await database.query(`
      SELECT 
        DATENAME(weekday, appointment_date) as day_name,
        DATEPART(weekday, appointment_date) as day_number,
        COUNT(*) as booking_count,
        COUNT(DISTINCT staff_id) as active_staff
      FROM bookings
      WHERE appointment_date >= DATEADD(month, -1, GETDATE())
      AND status NOT IN ('cancelled')
      GROUP BY DATENAME(weekday, appointment_date), DATEPART(weekday, appointment_date)
      ORDER BY day_number
    `);

    res.json({
      success: true,
      data: {
        staff_performance: staffPerformance.recordset,
        workload_by_day: workloadByDay.recordset
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/dashboard/customer-analytics
// @desc    Get customer analytics
// @access  Private
router.get('/customer-analytics', async (req, res, next) => {
  try {
    // Customer segments
    const customerSegments = await database.query(`
      SELECT 
        status,
        COUNT(*) as count,
        AVG(CAST(total_spent as FLOAT)) as avg_spent,
        SUM(total_spent) as total_spent
      FROM customers
      GROUP BY status
    `);

    // Customer acquisition by month
    const acquisitionByMonth = await database.query(`
      SELECT 
        DATEPART(year, created_at) as year,
        DATEPART(month, created_at) as month,
        COUNT(*) as new_customers,
        AVG(CAST(total_spent as FLOAT)) as avg_spent_new_customers
      FROM customers
      WHERE created_at >= DATEADD(month, -12, GETDATE())
      GROUP BY DATEPART(year, created_at), DATEPART(month, created_at)
      ORDER BY year, month
    `);

    // Customer retention analysis
    const retentionAnalysis = await database.query(`
      SELECT 
        CASE 
          WHEN last_visit >= DATEADD(day, -30, GETDATE()) THEN 'Active (Last 30 days)'
          WHEN last_visit >= DATEADD(day, -90, GETDATE()) THEN 'Recent (30-90 days)'
          WHEN last_visit >= DATEADD(day, -180, GETDATE()) THEN 'Inactive (90-180 days)'
          WHEN last_visit IS NOT NULL THEN 'Lost (180+ days)'
          ELSE 'Never visited'
        END as retention_category,
        COUNT(*) as customer_count,
        AVG(CAST(total_spent as FLOAT)) as avg_lifetime_value
      FROM customers
      GROUP BY 
        CASE 
          WHEN last_visit >= DATEADD(day, -30, GETDATE()) THEN 'Active (Last 30 days)'
          WHEN last_visit >= DATEADD(day, -90, GETDATE()) THEN 'Recent (30-90 days)'
          WHEN last_visit >= DATEADD(day, -180, GETDATE()) THEN 'Inactive (90-180 days)'
          WHEN last_visit IS NOT NULL THEN 'Lost (180+ days)'
          ELSE 'Never visited'
        END
    `);

    // Top customers by spending
    const topCustomers = await database.query(`
      SELECT TOP 10
        name,
        email,
        phone,
        total_visits,
        total_spent,
        status,
        last_visit
      FROM customers
      ORDER BY total_spent DESC
    `);

    res.json({
      success: true,
      data: {
        customer_segments: customerSegments.recordset,
        acquisition_by_month: acquisitionByMonth.recordset,
        retention_analysis: retentionAnalysis.recordset,
        top_customers: topCustomers.recordset
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/dashboard/booking-trends
// @desc    Get booking trends and patterns
// @access  Private
router.get('/booking-trends', async (req, res, next) => {
  try {
    // Booking trends by hour
    const bookingsByHour = await database.query(`
      SELECT 
        DATEPART(hour, CAST(appointment_time as DATETIME)) as hour,
        COUNT(*) as booking_count,
        AVG(CAST(total_amount as FLOAT)) as avg_amount
      FROM bookings
      WHERE appointment_date >= DATEADD(month, -3, GETDATE())
      GROUP BY DATEPART(hour, CAST(appointment_time as DATETIME))
      ORDER BY hour
    `);

    // Booking trends by day of week
    const bookingsByDayOfWeek = await database.query(`
      SELECT 
        DATENAME(weekday, appointment_date) as day_name,
        DATEPART(weekday, appointment_date) as day_number,
        COUNT(*) as booking_count,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_count,
        SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) as revenue
      FROM bookings
      WHERE appointment_date >= DATEADD(month, -3, GETDATE())
      GROUP BY DATENAME(weekday, appointment_date), DATEPART(weekday, appointment_date)
      ORDER BY day_number
    `);

    // Service popularity trends
    const servicePopularity = await database.query(`
      SELECT 
        s.name,
        s.category,
        COUNT(b.id) as booking_count,
        COUNT(CASE WHEN b.status = 'completed' THEN 1 END) as completed_count,
        AVG(CASE WHEN b.status = 'completed' THEN CAST(b.total_amount as FLOAT) END) as avg_revenue
      FROM services s
      LEFT JOIN bookings b ON s.id = b.service_id AND b.appointment_date >= DATEADD(month, -3, GETDATE())
      WHERE s.is_active = 1
      GROUP BY s.id, s.name, s.category
      ORDER BY booking_count DESC
    `);

    // Cancellation analysis
    const cancellationAnalysis = await database.query(`
      SELECT 
        DATEPART(year, created_at) as year,
        DATEPART(month, created_at) as month,
        COUNT(*) as total_bookings,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_bookings,
        CAST(COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as FLOAT) / COUNT(*) * 100 as cancellation_rate
      FROM bookings
      WHERE created_at >= DATEADD(month, -12, GETDATE())
      GROUP BY DATEPART(year, created_at), DATEPART(month, created_at)
      ORDER BY year, month
    `);

    res.json({
      success: true,
      data: {
        bookings_by_hour: bookingsByHour.recordset,
        bookings_by_day_of_week: bookingsByDayOfWeek.recordset,
        service_popularity: servicePopularity.recordset,
        cancellation_analysis: cancellationAnalysis.recordset
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/dashboard/financial-summary
// @desc    Get financial summary and KPIs
// @access  Private
router.get('/financial-summary', async (req, res, next) => {
  try {
    const { period = 'month' } = req.query;

    // Calculate date ranges
    let currentPeriodStart, previousPeriodStart, previousPeriodEnd;
    
    switch (period) {
      case 'week':
        currentPeriodStart = `DATEADD(week, DATEDIFF(week, 0, GETDATE()), 0)`;
        previousPeriodStart = `DATEADD(week, -1, DATEADD(week, DATEDIFF(week, 0, GETDATE()), 0))`;
        previousPeriodEnd = `DATEADD(day, -1, DATEADD(week, DATEDIFF(week, 0, GETDATE()), 0))`;
        break;
      case 'year':
        currentPeriodStart = `DATEADD(year, DATEDIFF(year, 0, GETDATE()), 0)`;
        previousPeriodStart = `DATEADD(year, -1, DATEADD(year, DATEDIFF(year, 0, GETDATE()), 0))`;
        previousPeriodEnd = `DATEADD(day, -1, DATEADD(year, DATEDIFF(year, 0, GETDATE()), 0))`;
        break;
      case 'month':
      default:
        currentPeriodStart = `DATEADD(month, DATEDIFF(month, 0, GETDATE()), 0)`;
        previousPeriodStart = `DATEADD(month, -1, DATEADD(month, DATEDIFF(month, 0, GETDATE()), 0))`;
        previousPeriodEnd = `DATEADD(day, -1, DATEADD(month, DATEDIFF(month, 0, GETDATE()), 0))`;
        break;
    }

    // Financial KPIs
    const financialKPIs = await database.query(`
      SELECT 
        -- Current period
        SUM(CASE WHEN b.status = 'completed' AND b.appointment_date >= ${currentPeriodStart} THEN b.total_amount ELSE 0 END) as current_revenue,
        COUNT(CASE WHEN b.status = 'completed' AND b.appointment_date >= ${currentPeriodStart} THEN 1 END) as current_bookings,
        
        -- Previous period
        SUM(CASE WHEN b.status = 'completed' AND b.appointment_date >= ${previousPeriodStart} AND b.appointment_date <= ${previousPeriodEnd} THEN b.total_amount ELSE 0 END) as previous_revenue,
        COUNT(CASE WHEN b.status = 'completed' AND b.appointment_date >= ${previousPeriodStart} AND b.appointment_date <= ${previousPeriodEnd} THEN 1 END) as previous_bookings,
        
        -- Overall metrics
        AVG(CASE WHEN b.status = 'completed' THEN CAST(b.total_amount as FLOAT) END) as avg_booking_value,
        COUNT(DISTINCT CASE WHEN b.status = 'completed' AND b.appointment_date >= ${currentPeriodStart} THEN b.customer_id END) as active_customers
      FROM bookings b
    `);

    // Revenue breakdown by payment status
    const paymentBreakdown = await database.query(`
      SELECT 
        payment_status,
        COUNT(*) as booking_count,
        SUM(total_amount) as total_amount
      FROM bookings
      WHERE appointment_date >= ${currentPeriodStart}
      GROUP BY payment_status
    `);

    // Calculate growth rates
    const kpis = financialKPIs.recordset[0];
    const revenueGrowth = kpis.previous_revenue > 0 
      ? ((kpis.current_revenue - kpis.previous_revenue) / kpis.previous_revenue * 100)
      : 0;
    const bookingGrowth = kpis.previous_bookings > 0
      ? ((kpis.current_bookings - kpis.previous_bookings) / kpis.previous_bookings * 100)
      : 0;

    res.json({
      success: true,
      data: {
        period,
        kpis: {
          ...kpis,
          revenue_growth: revenueGrowth,
          booking_growth: bookingGrowth
        },
        payment_breakdown: paymentBreakdown.recordset
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;