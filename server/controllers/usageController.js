import User from '../models/User.js';
import { SubscriptionUtils } from '../config/subscriptionPlans.js';

/**
 * Usage Analytics Controller
 * 
 * Provides endpoints for users to track their usage and understand their limits
 */

/**
 * Get current user's usage statistics and limits
 * @route GET /api/usage/stats
 * @access Private
 */
export const getUserUsageStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check and reset monthly usage if needed
    await checkAndResetMonthlyUsage(user);

    const plan = SubscriptionUtils.getPlan(user.subscriptionPlan);
    if (!plan) {
      return res.status(400).json({ error: 'Invalid subscription plan' });
    }

    const usage = user.usageTracking || {};
    const limits = plan.limits;

    // Calculate usage statistics for each metric
    const usageStats = {
      chatRequests: {
        used: usage.chatRequestsThisMonth || 0,
        limit: limits.chatRequestsThisMonth,
        remaining: limits.chatRequestsThisMonth === -1 ? -1 : Math.max(0, limits.chatRequestsThisMonth - (usage.chatRequestsThisMonth || 0)),
        percentage: limits.chatRequestsThisMonth === -1 ? 0 : Math.min(100, ((usage.chatRequestsThisMonth || 0) / limits.chatRequestsThisMonth) * 100)
      },
      fileUploads: {
        used: usage.fileUploadsThisMonth || 0,
        limit: limits.fileUploadsThisMonth,
        remaining: limits.fileUploadsThisMonth === -1 ? -1 : Math.max(0, limits.fileUploadsThisMonth - (usage.fileUploadsThisMonth || 0)),
        percentage: limits.fileUploadsThisMonth === -1 ? 0 : Math.min(100, ((usage.fileUploadsThisMonth || 0) / limits.fileUploadsThisMonth) * 100)
      },
      curriculumUploads: {
        used: usage.curriculumUploadsThisMonth || 0,
        limit: limits.curriculumUploadsThisMonth,
        remaining: limits.curriculumUploadsThisMonth === -1 ? -1 : Math.max(0, limits.curriculumUploadsThisMonth - (usage.curriculumUploadsThisMonth || 0)),
        percentage: limits.curriculumUploadsThisMonth === -1 ? 0 : Math.min(100, ((usage.curriculumUploadsThisMonth || 0) / limits.curriculumUploadsThisMonth) * 100)
      },
      coursesCreated: {
        used: usage.coursesCreated || 0,
        limit: limits.coursesCreated,
        remaining: limits.coursesCreated === -1 ? -1 : Math.max(0, limits.coursesCreated - (usage.coursesCreated || 0)),
        percentage: limits.coursesCreated === -1 ? 0 : Math.min(100, ((usage.coursesCreated || 0) / limits.coursesCreated) * 100)
      },
      maxCollaboratorsPerQuiz: {
        used: 0, // This will be set dynamically based on current quiz
        limit: limits.maxCollaboratorsPerQuiz,
        remaining: limits.maxCollaboratorsPerQuiz === -1 ? -1 : limits.maxCollaboratorsPerQuiz,
        percentage: 0
      }
    };

    // Calculate next reset date
    const lastReset = new Date(user.lastUsageReset);
    const nextReset = new Date(lastReset.getFullYear(), lastReset.getMonth() + 1, lastReset.getDate());

    const response = {
      subscriptionPlan: user.subscriptionPlan,
      subscriptionStatus: user.subscriptionStatus,
      planDisplayName: plan.displayName,
      usageStats,
      resetInfo: {
        lastReset: user.lastUsageReset,
        nextReset,
        daysUntilReset: Math.ceil((nextReset - new Date()) / (1000 * 60 * 60 * 24))
      },
      features: plan.features
    };

    res.json(response);
  } catch (error) {
    console.error('Error getting usage stats:', error);
    res.status(500).json({ error: 'Unable to load usage statistics. Please try again.' });
  }
};

/**
 * Get usage history for analytics (last 12 months)
 * @route GET /api/usage/history
 * @access Private
 */
export const getUserUsageHistory = async (req, res) => {
  try {
    // This would require storing historical usage data
    // For now, we'll return the current month's data
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const currentUsage = user.usageTracking || {};
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format

    const history = {
      [currentMonth]: {
        chatRequests: currentUsage.chatRequestsThisMonth || 0,
        fileUploads: currentUsage.fileUploadsThisMonth || 0,
        curriculumUploads: currentUsage.curriculumUploadsThisMonth || 0
      }
    };

    res.json({ history });
  } catch (error) {
    console.error('Error getting usage history:', error);
    res.status(500).json({ error: 'Unable to load usage history. Please try again.' });
  }
};

/**
 * Check if user can perform a specific action
 * @route POST /api/usage/check-limit
 * @access Private
 */
export const checkActionLimit = async (req, res) => {
  try {
    const { action } = req.body;
    
    if (!action) {
      return res.status(400).json({ error: 'Action type is required' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await checkAndResetMonthlyUsage(user);

    const usage = user.usageTracking || {};
    let limitType;
    let currentUsage;

    // Map action to limit type
    switch (action) {
      case 'chat':
        limitType = 'chatRequestsThisMonth';
        currentUsage = usage.chatRequestsThisMonth || 0;
        break;
      case 'upload-file':
        limitType = 'fileUploadsThisMonth';
        currentUsage = usage.fileUploadsThisMonth || 0;
        break;
      case 'create-course':
        limitType = 'coursesCreated';
        currentUsage = usage.coursesCreated || 0;
        break;
      case 'upload-curriculum':
        limitType = 'curriculumUploadsThisMonth';
        currentUsage = usage.curriculumUploadsThisMonth || 0;
        break;
      default:
        return res.status(400).json({ error: 'Invalid action type' });
    }

    const limitCheck = SubscriptionUtils.checkLimit(
      user.subscriptionPlan,
      limitType,
      currentUsage
    );

    res.json({
      canPerformAction: limitCheck.isAllowed,
      currentUsage,
      limit: limitCheck.limit,
      remaining: limitCheck.remaining,
      isUnlimited: limitCheck.isUnlimited,
      upgradeRequired: !limitCheck.isAllowed
    });
  } catch (error) {
    console.error('Error checking action limit:', error);
    res.status(500).json({ error: 'Unable to check limits. Please try again.' });
  }
};

/**
 * Helper function to check and reset monthly usage
 * (Duplicated from middleware for controller use)
 */
const checkAndResetMonthlyUsage = async (user) => {
  const now = new Date();
  const lastReset = new Date(user.lastUsageReset);
  
  const monthsSinceReset = (now.getFullYear() - lastReset.getFullYear()) * 12 + 
                          (now.getMonth() - lastReset.getMonth());
  
  if (monthsSinceReset >= 1) {
    user.usageTracking = {
      chatRequestsThisMonth: 0,
      coursesCreated: user.usageTracking?.coursesCreated || 0,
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
