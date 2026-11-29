import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  getMySubscription,
  getAvailablePlans,
  getMyUsage,
  upgradeSubscription,
  cancelSubscription,
  getAnalytics,
  getUsersNearLimitsController,
  resetUserUsage,
  getBulkSubscriptionStatus,
  subscriptionHealthCheck
} from '../controllers/subscriptionController.js';
import { subscriptionValidations } from '../middleware/validation.js';

const router = express.Router();

/**
 * Subscription Routes
 * 
 * These routes handle subscription management, usage tracking,
 * and plan information for the Orqa application.
 */

// Public routes
router.get('/health', subscriptionHealthCheck);
router.get('/plans', getAvailablePlans);

// Protected routes (require authentication)
router.use(protect); // Apply authentication middleware to all routes below

// User subscription management
router.get('/me', getMySubscription);
router.get('/usage', getMyUsage);
router.post('/upgrade', subscriptionValidations.upgradeSubscription, upgradeSubscription);
router.post('/cancel', cancelSubscription);

// Admin routes (TODO: Add admin role middleware when implemented)
router.get('/analytics', getAnalytics);
router.get('/near-limits', getUsersNearLimitsController);
router.post('/admin/reset-usage/:userId', subscriptionValidations.resetUserUsage, resetUserUsage);
router.post('/admin/bulk-status', subscriptionValidations.getBulkSubscriptionStatus, getBulkSubscriptionStatus);

export default router;
