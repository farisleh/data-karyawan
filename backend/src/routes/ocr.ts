import { Router } from 'express';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { ocrPlate } from '../controllers/ocr.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
      cb(null, true);
    } else {
      cb(new Error('Only jpeg/png allowed'));
    }
  },
});

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'Rate limit exceeded. Max 5 requests/min per IP.' },
});

router.post('/plate', limiter, upload.single('file'), ocrPlate);

export default router;
