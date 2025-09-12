import express from 'express';
import { db } from '../config/database.js';
import { createPaymentUrl, verifyReturnUrl, vnpayResponseCodes } from '../config/vnpay.js';

const router = express.Router();

// POST /api/payment/create - Create VNPay payment URL
router.post('/create', async (req, res) => {
  try {
    const { bookingId, amount, orderInfo, bankCode } = req.body;
    
    console.log('💳 Creating VNPay payment for booking:', bookingId);
    
    // Validation
    if (!bookingId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID và số tiền là bắt buộc'
      });
    }
    
    // Check if booking exists
    const bookings = await db.executeQuery(
      'SELECT * FROM bookings WHERE id = ?',
      [bookingId]
    );
    
    if (!bookings || bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }
    
    const booking = bookings[0];
    
    // Generate transaction ID
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Create payment record
    await db.executeQuery(`
      INSERT INTO transactions (id, bookingId, amount, status, paymentMethod, transactionRef, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, GETDATE(), GETDATE())
    `, [transactionId, bookingId, amount, 'pending', 'vnpay', transactionId]);
    
    // Create VNPay payment URL
    const paymentUrl = createPaymentUrl(
      req,
      transactionId,
      amount,
      orderInfo || `Thanh toán booking ${bookingId} - ShopBarber`,
      bankCode
    );
    
    console.log('✅ VNPay payment URL created:', transactionId);
    
    res.json({
      success: true,
      message: 'Tạo link thanh toán thành công',
      data: {
        transactionId: transactionId,
        paymentUrl: paymentUrl,
        amount: amount,
        bookingId: bookingId
      }
    });
    
  } catch (error) {
    console.error('❌ Error creating VNPay payment:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi tạo link thanh toán',
      error: error.message
    });
  }
});

// GET /api/payment/return - Handle VNPay return callback
router.get('/return', async (req, res) => {
  try {
    console.log('🔄 Processing VNPay return callback...');
    
    const vnp_Params = req.query;
    const isValidSignature = verifyReturnUrl(vnp_Params);
    
    if (!isValidSignature) {
      console.log('❌ Invalid VNPay signature');
      return res.status(400).json({
        success: false,
        message: 'Chữ ký không hợp lệ'
      });
    }
    
    const transactionId = vnp_Params['vnp_TxnRef'];
    const responseCode = vnp_Params['vnp_ResponseCode'];
    const amount = parseInt(vnp_Params['vnp_Amount']) / 100; // Convert back from VNPay format
    const bankCode = vnp_Params['vnp_BankCode'];
    const transactionNo = vnp_Params['vnp_TransactionNo'];
    
    // Get transaction
    const transactions = await db.executeQuery(
      'SELECT * FROM transactions WHERE transactionRef = ?',
      [transactionId]
    );
    
    if (!transactions || transactions.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy giao dịch'
      });
    }
    
    const transaction = transactions[0];
    let paymentStatus = 'failed';
    let message = vnpayResponseCodes[responseCode] || 'Lỗi không xác định';
    
    if (responseCode === '00') {
      paymentStatus = 'completed';
      message = 'Thanh toán thành công';
      
      // Update booking status to confirmed
      await db.executeQuery(
        'UPDATE bookings SET status = ?, updatedAt = GETDATE() WHERE id = ?',
        ['confirmed', transaction.bookingId]
      );
    }
    
    // Update transaction status
    await db.executeQuery(`
      UPDATE transactions 
      SET status = ?, responseCode = ?, bankCode = ?, transactionNo = ?, updatedAt = GETDATE()
      WHERE id = ?
    `, [paymentStatus, responseCode, bankCode, transactionNo, transaction.id]);
    
    console.log(`✅ Payment processed: ${transactionId} - Status: ${paymentStatus}`);
    
    res.json({
      success: responseCode === '00',
      message: message,
      data: {
        transactionId: transactionId,
        bookingId: transaction.bookingId,
        amount: amount,
        status: paymentStatus,
        responseCode: responseCode,
        transactionNo: transactionNo
      }
    });
    
  } catch (error) {
    console.error('❌ Error processing VNPay return:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi xử lý kết quả thanh toán',
      error: error.message
    });
  }
});

// POST /api/payment/ipn - Handle VNPay IPN (Instant Payment Notification)
router.post('/ipn', async (req, res) => {
  try {
    console.log('📨 Processing VNPay IPN callback...');
    
    const vnp_Params = req.query;
    const isValidSignature = verifyReturnUrl(vnp_Params);
    
    if (!isValidSignature) {
      console.log('❌ Invalid VNPay IPN signature');
      return res.status(200).json({ RspCode: '97', Message: 'Invalid signature' });
    }
    
    const transactionId = vnp_Params['vnp_TxnRef'];
    const responseCode = vnp_Params['vnp_ResponseCode'];
    const amount = parseInt(vnp_Params['vnp_Amount']) / 100;
    const transactionNo = vnp_Params['vnp_TransactionNo'];
    
    // Get transaction
    const transactions = await db.executeQuery(
      'SELECT * FROM transactions WHERE transactionRef = ?',
      [transactionId]
    );
    
    if (!transactions || transactions.length === 0) {
      return res.status(200).json({ RspCode: '01', Message: 'Order not found' });
    }
    
    const transaction = transactions[0];
    
    // Check if amount matches
    if (transaction.amount !== amount) {
      return res.status(200).json({ RspCode: '04', Message: 'Amount invalid' });
    }
    
    // Check if already processed
    if (transaction.status === 'completed') {
      return res.status(200).json({ RspCode: '02', Message: 'Order already confirmed' });
    }
    
    if (responseCode === '00') {
      // Update transaction and booking
      await db.executeQuery(`
        UPDATE transactions 
        SET status = 'completed', responseCode = ?, transactionNo = ?, updatedAt = GETDATE()
        WHERE id = ?
      `, [responseCode, transactionNo, transaction.id]);
      
      await db.executeQuery(
        'UPDATE bookings SET status = ?, updatedAt = GETDATE() WHERE id = ?',
        ['confirmed', transaction.bookingId]
      );
      
      console.log(`✅ IPN processed successfully: ${transactionId}`);
      return res.status(200).json({ RspCode: '00', Message: 'Success' });
    } else {
      // Update transaction as failed
      await db.executeQuery(`
        UPDATE transactions 
        SET status = 'failed', responseCode = ?, updatedAt = GETDATE()
        WHERE id = ?
      `, [responseCode, transaction.id]);
      
      console.log(`❌ IPN payment failed: ${transactionId} - Code: ${responseCode}`);
      return res.status(200).json({ RspCode: '00', Message: 'Success' });
    }
    
  } catch (error) {
    console.error('❌ Error processing VNPay IPN:', error);
    return res.status(200).json({ RspCode: '99', Message: 'Unknown error' });
  }
});

// GET /api/payment/transactions - Get all transactions
router.get('/transactions', async (req, res) => {
  try {
    const { bookingId, status } = req.query;
    
    let query = `
      SELECT 
        t.*,
        b.userId,
        b.serviceId,
        u.name as userName,
        u.email as userEmail,
        s.name as serviceName
      FROM transactions t
      LEFT JOIN bookings b ON t.bookingId = b.id
      LEFT JOIN users u ON b.userId = u.id
      LEFT JOIN services s ON b.serviceId = s.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (bookingId) {
      query += ' AND t.bookingId = ?';
      params.push(bookingId);
    }
    
    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY t.createdAt DESC';
    
    const transactions = await db.executeQuery(query, params);
    
    res.json({
      success: true,
      data: { 
        transactions: transactions || [],
        total: transactions ? transactions.length : 0
      }
    });
    
  } catch (error) {
    console.error('❌ Error getting transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy danh sách giao dịch',
      error: error.message
    });
  }
});

// GET /api/payment/status/:transactionId - Get transaction status
router.get('/status/:transactionId', async (req, res) => {
  try {
    const { transactionId } = req.params;
    
    const transactions = await db.executeQuery(`
      SELECT 
        t.*,
        b.userId,
        b.serviceId,
        u.name as userName,
        s.name as serviceName
      FROM transactions t
      LEFT JOIN bookings b ON t.bookingId = b.id
      LEFT JOIN users u ON b.userId = u.id
      LEFT JOIN services s ON b.serviceId = s.id
      WHERE t.transactionRef = ? OR t.id = ?
    `, [transactionId, transactionId]);
    
    if (!transactions || transactions.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy giao dịch'
      });
    }
    
    res.json({
      success: true,
      data: { transaction: transactions[0] }
    });
    
  } catch (error) {
    console.error('❌ Error getting transaction status:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy trạng thái giao dịch',
      error: error.message
    });
  }
});

export default router;