import express from 'express';
import { generateGraphEquations } from '../controllers/graphController.js';
import { protect } from '../middleware/auth.js';
import { graphValidations } from '../middleware/validation.js';

const router = express.Router();

// POST /api/graph - graph equation generation
router.post('/', protect, graphValidations.generateGraphEquations, generateGraphEquations);

export default router;