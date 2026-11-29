import express from 'express';
import { generateWordDocument } from '../controllers/wordController.js';
import { protect } from '../middleware/auth.js';
import { pdfValidations } from '../middleware/validation.js'; // Reuse PDF validations as they're similar

const router = express.Router();

// Word document generation endpoint
router.post('/', protect, pdfValidations.generatePdf, generateWordDocument);

export default router;
