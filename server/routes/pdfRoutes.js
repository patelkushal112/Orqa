import express from 'express';
import { generatePdf, generateSolutionKey } from '../controllers/pdfController.js';
import { protect } from '../middleware/auth.js';
import { pdfValidations } from '../middleware/validation.js';

const router = express.Router();

// PDF generation endpoints (no limits)
router.post('/', protect, pdfValidations.generatePdf, generatePdf);
router.post('/solution-key', protect, pdfValidations.generateSolutionKey, generateSolutionKey);

export default router;