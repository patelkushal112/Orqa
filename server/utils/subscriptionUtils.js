import User from '../models/User.js';
import { SubscriptionUtils } from '../config/subscriptionPlans.js';

/**
 * Subscription and Usage Tracking Utilities
 * 
 * This file provides utility functions for managing subscriptions,
 * tracking usage, and generating analytics data.
 */

/**
 * Mapping between plan limit keys and user usage tracking keys
 * Since we've standardized field names, most map directly now
 */
const USAGE_KEY_MAPPING = {
  'chatRequestsThisMonth': 'chatRequestsThisMonth',
  'coursesCreated': 'coursesCreated',
  'fileUploadsThisMonth': 'fileUploadsThisMonth',
  'curriculumUploadsThisMonth': 'curriculumUploadsThisMonth',
  'maxFileSizeMB': 'maxFileSizeMB'
};

/**
 * Get comprehensive subscription information for a user
 * @param {string} userId - User ID
 * @returns {Object|null} Complete subscription information
 */
export const getUserSubscriptionData = async (userId) => {
  try {
    const user = await User.findById(userId).select('-password');
    if (!user) return null;

    // Check if monthly usage needs reset
    await resetUsageIfNeeded(user);

    const plan = SubscriptionUtils.getPlan(user.subscriptionPlan);
    if (!plan) return null;

    // Calculate usage percentages and remaining amounts
    const usageDetails = {};
    const usage = user.usageTracking || {};

    Object.keys(plan.limits).forEach(limitType => {
      const limit = plan.limits[limitType];
      const usageKey = USAGE_KEY_MAPPING[limitType] || limitType;
      const current = usage[usageKey] || 0;
      
      if (limit === -1) {
        // Unlimited
        usageDetails[limitType] = {
          current,
          limit: -1,
          remaining: -1,
          percentage: 0,
          isUnlimited: true,
          isNearLimit: false,
          isOverLimit: false
        };
      } else if (limit === 0) {
        // Not allowed
        usageDetails[limitType] = {
          current: 0,
          limit: 0,
          remaining: 0,
          percentage: 100,
          isUnlimited: false,
          isNearLimit: false,
          isOverLimit: true
        };
      } else {
        // Has specific limit
        const remaining = Math.max(0, limit - current);
        const percentage = limit > 0 ? Math.min(100, (current / limit) * 100) : 0;
        
        usageDetails[limitType] = {
          current,
          limit,
          remaining,
          percentage: Math.round(percentage),
          isUnlimited: false,
          isNearLimit: percentage >= 80, // 80% or more is "near limit"
          isOverLimit: current >= limit
        };
      }
    });

    // Calculate next reset date
    const lastReset = new Date(user.lastUsageReset);
    const nextReset = new Date(lastReset.getFullYear(), lastReset.getMonth() + 1, lastReset.getDate());

    return {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      },
      subscription: {
        plan: user.subscriptionPlan,
        status: user.subscriptionStatus,
        startDate: user.subscriptionStartDate,
        endDate: user.subscriptionEndDate,
        stripeCustomerId: user.stripeCustomerId,
        stripeSubscriptionId: user.stripeSubscriptionId
      },
      planDetails: {
        name: plan.displayName,
        price: plan.price,
        currency: plan.currency,
        interval: plan.interval,
        description: plan.description,
        features: plan.features,
        limits: plan.limits
      },
      usage: usageDetails,
      billing: {
        lastReset: user.lastUsageReset,
        nextReset,
        daysUntilReset: Math.ceil((nextReset - new Date()) / (1000 * 60 * 60 * 24))
      }
    };
  } catch (error) {
    console.error('Error getting user subscription data:', error);
    return null;
  }
};

/**
 * Reset monthly usage if a new billing cycle has started
 * @param {Object} user - User document
 * @returns {boolean} Whether usage was reset
 */
export const resetUsageIfNeeded = async (user) => {
  const now = new Date();
  const lastReset = new Date(user.lastUsageReset);
  
  // Check if it's been more than a month since last reset
  const monthsSinceReset = (now.getFullYear() - lastReset.getFullYear()) * 12 + 
                          (now.getMonth() - lastReset.getMonth());
  
  if (monthsSinceReset >= 1) {
    // Reset monthly usage counters (but keep totals like coursesCreated)
    const resetUsage = {
      chatRequestsThisMonth: 0,
      coursesCreated: user.usageTracking?.coursesCreated || 0, // Keep total
      fileUploadsThisMonth: 0,
      curriculumUploadsThisMonth: 0
    };

    await User.findByIdAndUpdate(user._id, {
      usageTracking: resetUsage,
      lastUsageReset: now
    });
    
    console.log(`Reset monthly usage for user ${user._id}`);
    return true;
  }
  
  return false;
};

/**
 * Manually increment usage for a user
 * @param {string} userId - User ID
 * @param {string} usageType - Type of usage to increment
 * @param {number} amount - Amount to increment (default: 1)
 * @returns {Object} Updated usage info
 */
export const incrementUserUsage = async (userId, usageType, amount = 1) => {
  try {
    const updateQuery = {};
    updateQuery[`usageTracking.${usageType}`] = amount;
    
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: updateQuery },
      { new: true, select: 'usageTracking subscriptionPlan' }
    );

    if (!updatedUser) {
      throw new Error('Unable to find user account. Please try again.');
    }

    // Return updated usage info
    const plan = SubscriptionUtils.getPlan(updatedUser.subscriptionPlan);
    const limit = plan ? plan.limits[usageType] : 0;
    const current = updatedUser.usageTracking[usageType] || 0;

    return {
      success: true,
      current,
      limit,
      remaining: limit === -1 ? -1 : Math.max(0, limit - current),
      isOverLimit: limit !== -1 && current >= limit
    };
  } catch (error) {
    console.error('Error incrementing user usage:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Check if user can perform an action based on usage limits
 * @param {string} userId - User ID
 * @param {string} limitType - Type of limit to check
 * @returns {Object} Limit check result
 */
export const checkUserUsageLimit = async (userId) => {
  try {
    const user = await User.findById(userId).select('subscriptionPlan usageTracking lastUsageReset');
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    await resetUsageIfNeeded(user);
    
    const plan = SubscriptionUtils.getPlan(user.subscriptionPlan);
    if (!plan) {
      return { success: false, error: 'Invalid subscription plan' };
    }

    const limitChecks = {};
    Object.keys(plan.limits).forEach(limitType => {
      const usageKey = USAGE_KEY_MAPPING[limitType] || limitType;
      const current = user.usageTracking?.[usageKey] || 0;
      limitChecks[limitType] = SubscriptionUtils.checkLimit(user.subscriptionPlan, limitType, current);
    });

    return {
      success: true,
      plan: user.subscriptionPlan,
      limits: limitChecks
    };
  } catch (error) {
    console.error('Error checking user usage limits:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Upgrade user's subscription plan
 * @param {string} userId - User ID
 * @param {string} newPlan - New plan ID
 * @param {Object} subscriptionData - Additional subscription data from Stripe
 * @returns {Object} Update result
 */
export const upgradeUserSubscription = async (userId, newPlan, subscriptionData = {}) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    // Validate new plan
    if (!SubscriptionUtils.isPlanAvailable(newPlan)) {
      return { success: false, error: 'Invalid subscription plan' };
    }

    const updateData = {
      subscriptionPlan: newPlan,
      subscriptionStatus: 'active',
      subscriptionStartDate: new Date(),
      ...subscriptionData
    };

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, select: '-password' }
    );

    console.log(`Upgraded user ${userId} to ${newPlan} plan`);

    return {
      success: true,
      user: updatedUser,
      previousPlan: user.subscriptionPlan,
      newPlan: newPlan
    };
  } catch (error) {
    console.error('Error upgrading user subscription:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Cancel user's subscription (but keep access until end of billing period)
 * @param {string} userId - User ID
 * @returns {Object} Cancellation result
 */
export const cancelUserSubscription = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    // Set status to cancelled but don't change plan immediately
    // Plan will be downgraded to free when subscription expires
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { subscriptionStatus: 'cancelled' },
      { new: true, select: '-password' }
    );

    console.log(`Cancelled subscription for user ${userId}`);

    return {
      success: true,
      user: updatedUser,
      accessUntil: user.subscriptionEndDate
    };
  } catch (error) {
    console.error('Error cancelling user subscription:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get usage analytics for admin dashboard
 * @param {Object} options - Query options
 * @returns {Object} Analytics data
 */
export const getUsageAnalytics = async (options = {}) => {
  try {
    const {
      startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      endDate = new Date(),
      planFilter = null
    } = options;

    const matchQuery = {
      createdAt: { $gte: startDate, $lte: endDate }
    };

    if (planFilter) {
      matchQuery.subscriptionPlan = planFilter;
    }

    const analytics = await User.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$subscriptionPlan',
          userCount: { $sum: 1 },
          totalChatRequests: { $sum: '$usageTracking.chatRequestsThisMonth' },
          totalCoursesCreated: { $sum: '$usageTracking.coursesCreated' },
          averageChatRequests: { $avg: '$usageTracking.chatRequestsThisMonth' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get subscription status breakdown
    const statusBreakdown = await User.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            plan: '$subscriptionPlan',
            status: '$subscriptionStatus'
          },
          count: { $sum: 1 }
        }
      }
    ]);

    return {
      success: true,
      analytics,
      statusBreakdown,
      period: { startDate, endDate }
    };
  } catch (error) {
    console.error('Error getting usage analytics:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get users who are approaching their limits (for proactive upgrade suggestions)
 * @param {number} thresholdPercentage - Percentage threshold (default: 80)
 * @returns {Array} Users approaching limits
 */
export const getUsersNearLimits = async (thresholdPercentage = 80) => {
  try {
    const users = await User.find({
      subscriptionPlan: 'free', // Only check free users
      subscriptionStatus: 'active'
    }).select('email firstName lastName subscriptionPlan usageTracking lastUsageReset');

    const usersNearLimits = [];

    for (const user of users) {
      await resetUsageIfNeeded(user);
      
      const plan = SubscriptionUtils.getPlan(user.subscriptionPlan);
      if (!plan) continue;

      const nearLimitFeatures = [];
      
      Object.keys(plan.limits).forEach(limitType => {
        const limit = plan.limits[limitType];
        const usageKey = USAGE_KEY_MAPPING[limitType] || limitType;
        const current = user.usageTracking?.[usageKey] || 0;
        
        if (limit > 0) { // Only check features with actual limits
          const percentage = (current / limit) * 100;
          if (percentage >= thresholdPercentage) {
            nearLimitFeatures.push({
              feature: limitType,
              current,
              limit,
              percentage: Math.round(percentage)
            });
          }
        }
      });

      if (nearLimitFeatures.length > 0) {
        usersNearLimits.push({
          userId: user._id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          plan: user.subscriptionPlan,
          nearLimitFeatures
        });
      }
    }

    return usersNearLimits;
  } catch (error) {
    console.error('Error getting users near limits:', error);
    return [];
  }
};

/**
 * Reset usage for a specific user (admin function)
 * @param {string} userId - User ID
 * @param {Array} usageTypes - Specific usage types to reset, or null for all
 * @returns {Object} Reset result
 */
export const adminResetUserUsage = async (userId, usageTypes = null) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    let resetUsage;
    
    if (usageTypes && Array.isArray(usageTypes)) {
      // Reset specific usage types
      resetUsage = { ...user.usageTracking };
      usageTypes.forEach(type => {
        if (type !== 'coursesCreated') { // Don't reset total courses
          resetUsage[type] = 0;
        }
      });
    } else {
      // Reset all monthly usage
      resetUsage = {
        chatRequestsThisMonth: 0,
        coursesCreated: user.usageTracking?.coursesCreated || 0, // Keep total
        fileUploadsThisMonth: 0,
        curriculumUploadsThisMonth: 0
      };
    }

    await User.findByIdAndUpdate(userId, {
      usageTracking: resetUsage,
      lastUsageReset: new Date()
    });

    console.log(`Admin reset usage for user ${userId}`, usageTypes || 'all');

    return { success: true, resetTypes: usageTypes || 'all' };
  } catch (error) {
    console.error('Error resetting user usage:', error);
    return { success: false, error: error.message };
  }
};
