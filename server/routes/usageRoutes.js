import express from 'express';
import { protect } from '../middleware/auth.js';
import { 
  getUserUsageStats, 
  getUserUsageHistory, 
  checkActionLimit 
} from '../controllers/usageController.js';
import { usageValidations } from '../middleware/validation.js';

const router = express.Router();

/**
 * Usage Analytics Routes
 * All routes require authentication
 */

// Get current user's usage statistics and limits
router.get('/stats', protect, getUserUsageStats);

// Get usage history for analytics
router.get('/history', protect, usageValidations.getUserUsageHistory, getUserUsageHistory);

// Check if user can perform a specific action
router.post('/check-limit', protect, usageValidations.checkActionLimit, checkActionLimit);

export default router;
