import { db } from '../config/database.js';

// POST /api/contact - Submit contact form
export const submitContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    
    console.log('📧 Processing contact form submission:', { name, email, subject });
    
    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng điền đầy đủ thông tin bắt buộc (Tên, Email, Tin nhắn)'
      });
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Định dạng email không hợp lệ'
      });
    }
    
    // Generate contact ID
    const contactId = `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();
    
    if (db.useSQLite) {
      // SQLite insert
      await new Promise((resolve, reject) => {
        db.sqliteDb.run(`
          INSERT INTO contacts (id, name, email, phone, subject, message, status, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [contactId, name, email, phone || null, subject || 'Liên hệ từ website', message, 'new', now, now], 
        function(err) {
          if (err) reject(err);
          else resolve(this);
        });
      });
      
      console.log('✅ Contact message saved successfully (SQLite):', contactId);

    } else {
      // SQL Server insert
      const pool = db.sqlServerPool;
      
      await pool.request()
        .input('id', contactId)
        .input('name', name)
        .input('email', email)
        .input('phone', phone || null)
        .input('subject', subject || 'Liên hệ từ website')
        .input('message', message)
        .input('status', 'new')
        .input('createdAt', new Date())
        .query(`
          INSERT INTO contacts (id, name, email, phone, subject, message, status, createdAt, updatedAt)
          VALUES (@id, @name, @email, @phone, @subject, @message, @status, @createdAt, @createdAt)
        `);
      
      console.log('✅ Contact message saved successfully (SQL Server):', contactId);
    }
    
    res.status(201).json({
      success: true,
      message: 'Tin nhắn của bạn đã được gửi thành công. Chúng tôi sẽ liên hệ lại trong thời gian sớm nhất.',
      data: {
        contactId: contactId,
        submittedAt: now
      }
    });
    
  } catch (error) {
    console.error('❌ Error processing contact form:', error);
    
    res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống. Vui lòng thử lại sau.',
      error: error.message
    });
  }
};

// GET /api/contact - Get all contact messages
export const getContacts = async (req, res) => {
  try {
    console.log('📋 Fetching contact messages...');
    
    let contacts = [];
    
    if (db.useSQLite) {
      contacts = await new Promise((resolve, reject) => {
        db.sqliteDb.all(`
          SELECT id, name, email, phone, subject, message, status, createdAt, updatedAt
          FROM contacts
          ORDER BY createdAt DESC
        `, (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        });
      });
      
      console.log(`✅ Found ${contacts.length} contact messages (SQLite)`);

    } else {
      const pool = db.sqlServerPool;
      
      const result = await pool.request()
        .query(`
          SELECT id, name, email, phone, subject, message, status, createdAt, updatedAt
          FROM contacts
          ORDER BY createdAt DESC
        `);
      
      contacts = result.recordset;
      
      console.log(`✅ Found ${contacts.length} contact messages (SQL Server)`);
    }
    
    res.json({
      success: true,
      data: {
        contacts: contacts,
        total: contacts.length
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching contact messages:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách tin nhắn',
      error: error.message
    });
  }
};