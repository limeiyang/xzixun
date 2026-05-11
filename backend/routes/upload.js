const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'image-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png|gif/;
    const extname = fileTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = fileTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('只支持图片文件'));
    }
  }
});

router.post('/image', (req, res) => {
  console.log(`[UPLOAD] Content-Type: ${req.headers['content-type']}`);
  console.log(`[UPLOAD] Content-Length: ${req.headers['content-length']}`);
  
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.log(`[UPLOAD ERROR] ${err.message}`);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: '文件大小超过限制（最大5MB）' });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
    
    if (!req.file) {
      console.log('[UPLOAD ERROR] No file uploaded');
      return res.status(400).json({ success: false, message: '请选择图片文件' });
    }
    
    console.log(`[UPLOAD SUCCESS] File: ${req.file.originalname}, Size: ${req.file.size} bytes, Saved as: ${req.file.filename}`);
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ success: true, url: imageUrl });
  });
});

module.exports = router;