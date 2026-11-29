import { 
  getUserSubscriptionData,
  checkUserUsageLimit,
  upgradeUserSubscription,
  cancelUserSubscription,
  getUsersNearLimits,
  getUsageAnalytics,
  adminResetUserUsage
} from '../utils/subscriptionUtils.js';
import { SubscriptionUtils } from '../config/subscriptionPlans.js';

/**
 * Subscription Controller
 * 
 * Handles API endpoints related to subscription management,
 * usage tracking, and plan information.
 */

/**
 * Get current user's subscription information
 * @route GET /api/subscription/me
 * @access Private
 */
export const getMySubscription = async (req, res) => {
  try {
    const subscriptionData = await getUserSubscriptionData(req.user._id);
    
    if (!subscriptionData) {
      return res.status(404).json({
        success: false,
        error: 'Subscription data not found'
      });
    }

    res.json({
      success: true,
      data: subscriptionData
    });
  } catch (error) {
    console.error('Error getting user subscription:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting subscription data'
    });
  }
};

/**
 * Get all available subscription plans
 * @route GET /api/subscription/plans
 * @access Public
 */
export const getAvailablePlans = async (req, res) => {
  try {
    const plans = SubscriptionUtils.getPlanComparison();
    
    res.json({
      success: true,
      data: plans
    });
  } catch (error) {
    console.error('Error getting available plans:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting plans'
    });
  }
};

/**
 * Check current user's usage limits
 * @route GET /api/subscription/usage
 * @access Private
 */
export const getMyUsage = async (req, res) => {
  try {
    const usageData = await checkUserUsageLimit(req.user._id);
    
    if (!usageData.success) {
      return res.status(400).json({
        success: false,
        error: usageData.error
      });
    }

    res.json({
      success: true,
      data: usageData
    });
  } catch (error) {
    console.error('Error getting user usage:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting usage data'
    });
  }
};

/**
 * Upgrade user subscription (will be used with Stripe webhook)
 * @route POST /api/subscription/upgrade
 * @access Private
 */
export const upgradeSubscription = async (req, res) => {
  try {
    const { newPlan, stripeSubscriptionId, stripeCustomerId, subscriptionEndDate } = req.body;

    if (!newPlan) {
      return res.status(400).json({
        success: false,
        error: 'New plan is required'
      });
    }

    const subscriptionData = {
      stripeSubscriptionId,
      stripeCustomerId,
      subscriptionEndDate: subscriptionEndDate ? new Date(subscriptionEndDate) : undefined
    };

    const result = await upgradeUserSubscription(req.user._id, newPlan, subscriptionData);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }

    res.json({
      success: true,
      message: `Successfully upgraded to ${result.newPlan} plan`,
      data: {
        previousPlan: result.previousPlan,
        newPlan: result.newPlan,
        user: result.user
      }
    });
  } catch (error) {
    console.error('Error upgrading subscription:', error);
    res.status(500).json({
      success: false,
      error: 'Server error upgrading subscription'
    });
  }
};

/**
 * Cancel user subscription
 * @route POST /api/subscription/cancel
 * @access Private
 */
export const cancelSubscription = async (req, res) => {
  try {
    const result = await cancelUserSubscription(req.user._id);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }

    res.json({
      success: true,
      message: 'Subscription cancelled successfully',
      data: {
        accessUntil: result.accessUntil,
        user: result.user
      }
    });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    res.status(500).json({
      success: false,
      error: 'Server error cancelling subscription'
    });
  }
};

/**
 * Get usage analytics (admin only)
 * @route GET /api/subscription/analytics
 * @access Private (Admin)
 */
export const getAnalytics = async (req, res) => {
  try {
    // TODO: Add admin role check when roles are implemented
    // if (req.user.role !== 'admin') {
    //   return res.status(403).json({ error: 'Admin access required' });
    // }

    const { startDate, endDate, planFilter } = req.query;
    
    const options = {};
    if (startDate) options.startDate = new Date(startDate);
    if (endDate) options.endDate = new Date(endDate);
    if (planFilter) options.planFilter = planFilter;

    const analytics = await getUsageAnalytics(options);
    
    if (!analytics.success) {
      return res.status(400).json({
        success: false,
        error: analytics.error
      });
    }

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Error getting analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting analytics'
    });
  }
};

/**
 * Get users near their limits (admin only)
 * @route GET /api/subscription/near-limits
 * @access Private (Admin)
 */
export const getUsersNearLimitsController = async (req, res) => {
  try {
    // TODO: Add admin role check when roles are implemented
    
    const { threshold = 80 } = req.query;
    const users = await getUsersNearLimits(parseInt(threshold));

    res.json({
      success: true,
      data: {
        users,
        threshold: parseInt(threshold),
        count: users.length
      }
    });
  } catch (error) {
    console.error('Error getting users near limits:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting users near limits'
    });
  }
};

/**
 * Reset user usage (admin only)
 * @route POST /api/subscription/admin/reset-usage/:userId
 * @access Private (Admin)
 */
export const resetUserUsage = async (req, res) => {
  try {
    // TODO: Add admin role check when roles are implemented
    
    const { userId } = req.params;
    const { usageTypes } = req.body;

    const result = await adminResetUserUsage(userId, usageTypes);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }

    res.json({
      success: true,
      message: `Usage reset successfully for user ${userId}`,
      data: {
        userId,
        resetTypes: result.resetTypes
      }
    });
  } catch (error) {
    console.error('Error resetting user usage:', error);
    res.status(500).json({
      success: false,
      error: 'Server error resetting usage'
    });
  }
};

/**
 * Get subscription status for multiple users (admin only)
 * @route POST /api/subscription/admin/bulk-status
 * @access Private (Admin)
 */
export const getBulkSubscriptionStatus = async (req, res) => {
  try {
    // TODO: Add admin role check when roles are implemented
    
    const { userIds } = req.body;
    
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'User IDs array is required'
      });
    }

    const subscriptionData = await Promise.all(
      userIds.map(async (userId) => {
        const data = await getUserSubscriptionData(userId);
        return data ? { userId, ...data } : { userId, error: 'User not found' };
      })
    );

    res.json({
      success: true,
      data: subscriptionData
    });
  } catch (error) {
    console.error('Error getting bulk subscription status:', error);
    res.status(500).json({
      success: false,
      error: 'Server error getting bulk status'
    });
  }
};

/**
 * Health check for subscription system
 * @route GET /api/subscription/health
 * @access Public
 */
export const subscriptionHealthCheck = async (req, res) => {
  try {
    const plans = SubscriptionUtils.getAvailablePlans();
    const planCount = plans.length;
    
    res.json({
      success: true,
      message: 'Subscription system is healthy',
      data: {
        availablePlans: planCount,
        systemStatus: 'operational',
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Subscription health check error:', error);
    res.status(500).json({
      success: false,
      error: 'Subscription system health check failed'
    });
  }
};
