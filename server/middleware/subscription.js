import User from '../models/User.js';
import { SubscriptionUtils } from '../config/subscriptionPlans.js';

/**
 * Subscription Middleware
 * 
 * This middleware provides subscription-based access control and usage tracking.
 * It should be used after the auth middleware (protect) since it requires req.user.
 */

/**
 * Check if user's monthly usage needs to be reset
 * Resets usage counters if it's been more than a month since last reset
 * @param {Object} user - User document from database
 * @returns {boolean} - Whether usage was reset
 */
const checkAndResetMonthlyUsage = async (user) => {
  const now = new Date();
  const lastReset = new Date(user.lastUsageReset);
  
  // Check if it's been more than a month since last reset
  const monthsSinceReset = (now.getFullYear() - lastReset.getFullYear()) * 12 + 
                          (now.getMonth() - lastReset.getMonth());
  
  if (monthsSinceReset >= 1) {
    // Reset all usage counters
    user.usageTracking = {
      chatRequestsThisMonth: 0,
      coursesCreated: user.usageTracking?.coursesCreated || 0, // Keep total courses
      fileUploadsThisMonth: 0,
      curriculumUploadsThisMonth: 0
    };
    user.lastUsageReset = now;
    await user.save();
    
    console.log(`Reset monthly usage for user ${user._id}`);
    return true;
  }
  
  return false;
};

/**
 * Increment usage counter for a specific metric
 * @param {string} userId - User ID
 * @param {string} usageType - Type of usage to increment
 * @param {number} amount - Amount to increment (default: 1)
 */
const incrementUsage = async (userId, usageType, amount = 1) => {
  try {
    const updateQuery = {};
    updateQuery[`usageTracking.${usageType}`] = amount;
    
    await User.findByIdAndUpdate(
      userId,
      { $inc: updateQuery },
      { new: true }
    );
    
    console.log(`Incremented ${usageType} by ${amount} for user ${userId}`);
  } catch (error) {
    console.error('Error incrementing usage:', error);
    // Don't throw error - usage tracking shouldn't break the main functionality
  }
};

/**
 * Middleware to check if user has access to a specific feature
 * @param {string} featureName - Name of the feature to check
 * @returns {Function} Express middleware function
 */
export const requireFeature = (featureName) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          code: 'AUTH_REQUIRED'
        });
      }

      // Check if user has access to this feature
      const hasAccess = SubscriptionUtils.hasFeature(req.user.subscriptionPlan, featureName);
      
      if (!hasAccess) {
        return res.status(403).json({
          error: 'Upgrade required',
          message: `This feature requires a premium subscription.`,
          feature: featureName,
          currentPlan: req.user.subscriptionPlan,
          code: 'FEATURE_UPGRADE_REQUIRED'
        });
      }

      next();
    } catch (error) {
      console.error('Feature check error:', error);
      res.status(500).json({ 
        error: 'Unable to check feature access. Please try again.',
        code: 'FEATURE_CHECK_ERROR'
      });
    }
  };
};

/**
 * Middleware to check usage limits and track usage
 * @param {string} limitType - Type of limit to check (e.g., 'chatRequestsThisMonth')
 * @param {Object} options - Options for limit checking
 * @param {boolean} options.trackUsage - Whether to increment usage after successful request (default: true)
 * @param {number} options.incrementAmount - Amount to increment usage by (default: 1)
 * @returns {Function} Express middleware function
 */
export const checkUsageLimit = (limitType, options = {}) => {
  const { trackUsage = true, incrementAmount = 1 } = options;
  
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          code: 'AUTH_REQUIRED'
        });
      }

      // Refresh user data and check for monthly reset
      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ 
          error: 'User not found',
          code: 'USER_NOT_FOUND'
        });
      }

      // Check and reset monthly usage if needed
      await checkAndResetMonthlyUsage(user);

      // Get current usage for this field
      const currentUsage = user.usageTracking?.[limitType] || 0;
      
      // Check if usage is within limits
      const limitCheck = SubscriptionUtils.checkLimit(
        user.subscriptionPlan, 
        limitType, 
        currentUsage
      );

      if (!limitCheck.isAllowed) {
        return res.status(429).json({
          error: 'Usage limit exceeded',
          message: `You have reached your monthly limit for this feature.`,
          limitType,
          currentUsage,
          limit: limitCheck.limit,
          remaining: limitCheck.remaining,
          currentPlan: user.subscriptionPlan,
          resetDate: new Date(user.lastUsageReset.getFullYear(), user.lastUsageReset.getMonth() + 1, user.lastUsageReset.getDate()),
          code: 'USAGE_LIMIT_EXCEEDED'
        });
      }

      // Store limit info in request for controllers to use
      req.subscriptionInfo = {
        plan: user.subscriptionPlan,
        limitCheck,
        currentUsage
      };

      // Store usage tracking info for post-request increment
      if (trackUsage) {
        req.usageTracking = {
          userId: user._id,
          limitType,
          incrementAmount
        };
      }

      next();
    } catch (error) {
      console.error('Usage limit check error:', error);
      res.status(500).json({ 
        error: 'Unable to check usage limits. Please try again.',
        code: 'USAGE_CHECK_ERROR'
      });
    }
  };
};

/**
 * Middleware to track usage after a successful request
 * This should be called after the main controller logic
 * Use this when you want to track usage only if the request was successful
 */
export const trackUsageAfterSuccess = async (req, res, next) => {
  // Store the original res.json and res.send methods
  const originalJson = res.json.bind(res);
  const originalSend = res.send.bind(res);
  let usageTracked = false; // Flag to prevent double tracking

  const trackUsage = () => {
    if (!usageTracked && res.statusCode >= 200 && res.statusCode < 300 && req.usageTracking) {
      usageTracked = true; // Mark as tracked
      incrementUsage(
        req.usageTracking.userId,
        req.usageTracking.limitType,
        req.usageTracking.incrementAmount
      ).catch(error => {
        console.error('Error tracking usage after success:', error);
      });
    }
  };

  // Override res.json to track usage on successful responses
  res.json = function(data) {
    trackUsage();
    return originalJson(data);
  };

  // Override res.send for non-JSON responses
  res.send = function(data) {
    trackUsage();
    return originalSend(data);
  };

  next();
};

/**
 * Combined middleware that checks both feature access and usage limits
 * @param {string} featureName - Feature to check access for
 * @param {string} limitType - Usage limit to check
 * @param {Object} options - Options for limit checking
 * @returns {Array} Array of middleware functions
 */
export const requireFeatureWithLimit = (featureName, limitType, options = {}) => {
  return [
    requireFeature(featureName),
    checkUsageLimit(limitType, options),
    trackUsageAfterSuccess
  ];
};

/**
 * Middleware to check subscription status (active, not expired, etc.)
 */
export const requireActiveSubscription = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Check subscription status
    if (user.subscriptionStatus === 'expired') {
      return res.status(403).json({
        error: 'Subscription expired',
        message: 'Your subscription has expired. Please renew to continue.',
        currentPlan: user.subscriptionPlan,
        code: 'SUBSCRIPTION_EXPIRED'
      });
    }

    if (user.subscriptionStatus === 'cancelled') {
      return res.status(403).json({
        error: 'Subscription cancelled',
        message: 'Your subscription has been cancelled.',
        currentPlan: user.subscriptionPlan,
        code: 'SUBSCRIPTION_CANCELLED'
      });
    }

    // Check subscription end date for premium plans
    if (user.subscriptionPlan !== 'free' && user.subscriptionEndDate) {
      const now = new Date();
      if (now > user.subscriptionEndDate) {
        // Update status to expired
        user.subscriptionStatus = 'expired';
        await user.save();
        
        return res.status(403).json({
          error: 'Subscription expired',
          message: 'Your subscription has expired. Please renew to continue.',
          currentPlan: user.subscriptionPlan,
          code: 'SUBSCRIPTION_EXPIRED'
        });
      }
    }

    next();
  } catch (error) {
    console.error('Subscription status check error:', error);
    res.status(500).json({ 
      error: 'Unable to check subscription status. Please try again.',
      code: 'SUBSCRIPTION_CHECK_ERROR'
    });
  }
};

/**
 * Utility function to manually increment usage (for use in controllers)
 * @param {string} userId - User ID
 * @param {string} usageType - Type of usage to increment
 * @param {number} amount - Amount to increment
 */
export const manuallyTrackUsage = incrementUsage;

/**
 * Utility function to get user's current usage and limits
 * @param {string} userId - User ID
 * @returns {Object} User's subscription info and usage
 */
export const getUserSubscriptionInfo = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return null;

    await checkAndResetMonthlyUsage(user);

    const plan = SubscriptionUtils.getPlan(user.subscriptionPlan);
    if (!plan) return null;

    return {
      plan: user.subscriptionPlan,
      status: user.subscriptionStatus,
      usage: user.usageTracking,
      limits: plan.limits,
      features: plan.features,
      lastReset: user.lastUsageReset
    };
  } catch (error) {
    console.error('Error getting user subscription info:', error);
    return null;
  }
};
