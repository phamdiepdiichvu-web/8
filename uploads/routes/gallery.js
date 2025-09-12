import { db } from '../config/database.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/gallery');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueName = `gallery-${Date.now()}-${Math.random().toString(36).substr(2, 9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file ảnh (JPEG, JPG, PNG, GIF, WebP)'));
    }
  }
});

// GET /api/gallery - Get all gallery images
export const getGallery = async (req, res) => {
  try {
    console.log('🖼️ Fetching gallery images...');
    
    let images = [];
    
    if (db.useSQLite) {
      images = await new Promise((resolve, reject) => {
        db.sqliteDb.all(`
          SELECT id, title, description, imageUrl, category, tags, isActive, createdAt, updatedAt
          FROM gallery
          WHERE isActive = 1
          ORDER BY createdAt DESC
        `, (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        });
      });
      
      console.log(`✅ Found ${images.length} gallery images (SQLite)`);

    } else {
      const pool = db.sqlServerPool;
      
      const result = await pool.request()
        .query(`
          SELECT id, title, description, imageUrl, category, tags, isActive, createdAt, updatedAt
          FROM gallery
          WHERE isActive = 1
          ORDER BY createdAt DESC
        `);
      
      images = result.recordset;
      
      console.log(`✅ Found ${images.length} gallery images (SQL Server)`);
    }
    
    res.json({
      success: true,
      data: {
        images: images,
        total: images.length
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching gallery images:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách hình ảnh',
      error: error.message
    });
  }
};

// GET /api/gallery/categories - Get all categories
export const getCategories = async (req, res) => {
  try {
    console.log('📂 Fetching gallery categories...');
    
    let categories = [];
    
    if (db.useSQLite) {
      categories = await new Promise((resolve, reject) => {
        db.sqliteDb.all(`
          SELECT category, COUNT(*) as count
          FROM gallery
          WHERE isActive = 1 AND category IS NOT NULL
          GROUP BY category
          ORDER BY count DESC
        `, (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        });
      });
      
      console.log(`✅ Found ${categories.length} categories (SQLite)`);

    } else {
      const pool = db.sqlServerPool;
      
      const result = await pool.request()
        .query(`
          SELECT DISTINCT category, COUNT(*) as count
          FROM gallery
          WHERE isActive = 1 AND category IS NOT NULL
          GROUP BY category
          ORDER BY count DESC
        `);
      
      categories = result.recordset;
      
      console.log(`✅ Found ${categories.length} categories (SQL Server)`);
    }
    
    res.json({
      success: true,
      data: {
        categories: categories
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh mục',
      error: error.message
    });
  }
};

// POST /api/gallery - Upload new image
export const uploadImage = async (req, res) => {
  try {
    const { title, description, category, tags } = req.body;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng chọn file ảnh để upload'
      });
    }
    
    console.log('📤 Uploading new gallery image:', req.file.filename);
    
    // Generate image ID
    const imageId = `gallery-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Create image URL (relative path for frontend)
    const imageUrl = `/uploads/gallery/${req.file.filename}`;
    const now = new Date().toISOString();
    
    if (db.useSQLite) {
      // SQLite insert
      await new Promise((resolve, reject) => {
        db.sqliteDb.run(`
          INSERT INTO gallery (id, title, description, imageUrl, category, tags, isActive, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [imageId, title || 'Untitled', description || '', imageUrl, category || 'general', tags || '', 1, now, now], 
        function(err) {
          if (err) reject(err);
          else resolve(this);
        });
      });
      
      console.log('✅ Gallery image uploaded successfully (SQLite):', imageId);

    } else {
      // SQL Server insert
      const pool = db.sqlServerPool;
      
      await pool.request()
        .input('id', imageId)
        .input('title', title || 'Untitled')
        .input('description', description || '')
        .input('imageUrl', imageUrl)
        .input('category', category || 'general')
        .input('tags', tags || '')
        .input('isActive', true)
        .input('createdAt', new Date())
        .query(`
          INSERT INTO gallery (id, title, description, imageUrl, category, tags, isActive, createdAt, updatedAt)
          VALUES (@id, @title, @description, @imageUrl, @category, @tags, @isActive, @createdAt, @createdAt)
        `);
      
      console.log('✅ Gallery image uploaded successfully (SQL Server):', imageId);
    }
    
    res.status(201).json({
      success: true,
      message: 'Ảnh đã được upload thành công',
      data: {
        id: imageId,
        title: title || 'Untitled',
        description: description || '',
        imageUrl: imageUrl,
        category: category || 'general',
        tags: tags || '',
        filename: req.file.filename
      }
    });
    
  } catch (error) {
    console.error('❌ Error uploading gallery image:', error);
    
    // Clean up uploaded file if database insert failed
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Failed to cleanup uploaded file:', cleanupError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Lỗi khi upload ảnh',
      error: error.message
    });
  }
};