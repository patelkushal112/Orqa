/**
 * Subscription Plans Configuration
 * 
 * This file defines all subscription plans, their limits, features, and pricing.
 * Centralized configuration makes it easy to modify plans without touching multiple files.
 */

// Plan definitions with limits and features
export const SUBSCRIPTION_PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    displayName: 'Free Plan',
    price: 0,
    currency: 'USD',
    interval: 'month',
    description: 'Perfect for getting started with AI-powered education',
    
    // Usage limits (-1 means unlimited)
    limits: {
      chatRequestsThisMonth: 50,
      coursesCreated: 5,
      maxCollaboratorsPerQuiz: 1,
      fileUploadsThisMonth: 20,
      curriculumUploadsThisMonth: 1,
      maxFileSizeMB: 10
    },
    
    // Feature access
    features: {
      // Core features
      basicChat: true,
      questionGeneration: true,
      pdfExport: true,
      curriculumAlignment: true,
      desmosGraphing: true,
      solutionKeys: true,
      
      // Advanced features
      unlimitedChat: false,
      automaticGrading: false,
      advancedCollaboration: false,
      lessonPlanGeneration: false,
      prioritySupport: false,
      advancedAnalytics: false,
      customBranding: false
    },
    
    // Stripe configuration (null for free plan)
    stripe: {
      priceId: null,
      productId: null
    }
  },
  
  premium: {
    id: 'premium',
    name: 'premium',
    displayName: 'Premium Plan',
    price: 1999, // $19.99 in cents
    currency: 'USD',
    interval: 'month',
    description: 'Unlock the full power of Orqa for serious educators',
    
    // Usage limits (-1 means unlimited)
    limits: {
      chatRequestsThisMonth: -1, // Unlimited
      coursesCreated: -1, // Unlimited
      maxCollaboratorsPerQuiz: -1, // Unlimited
      fileUploadsThisMonth: -1, // Unlimited
      curriculumUploadsThisMonth: -1, // Unlimited
      maxFileSizeMB: 100 // 100MB file size limit
    },
    
    // Feature access
    features: {
      // Core features (all included)
      basicChat: true,
      questionGeneration: true,
      pdfExport: true,
      curriculumAlignment: true,
      desmosGraphing: true,
      solutionKeys: true,
      
      // Premium features
      unlimitedChat: true,
      automaticGrading: true,
      advancedCollaboration: true,
      lessonPlanGeneration: true,
      prioritySupport: true,
      advancedAnalytics: true,
      customBranding: false // Reserved for enterprise
    },
    
    // Stripe configuration (to be filled when Stripe is set up)
    stripe: {
      priceId: null, // Will be set during Stripe integration
      productId: null // Will be set during Stripe integration
    }
  },
  
  // Future enterprise plan (disabled for now)
  enterprise: {
    id: 'enterprise',
    name: 'enterprise',
    displayName: 'Enterprise Plan',
    price: 4999, // $49.99 in cents
    currency: 'USD',
    interval: 'month',
    description: 'Advanced features for institutions and organizations',
    enabled: false, // Not available yet
    
    limits: {
      chatRequestsThisMonth: -1,
      coursesCreated: -1,
      maxCollaboratorsPerQuiz: -1,
      fileUploadsThisMonth: -1,
      curriculumUploadsThisMonth: -1,
      maxFileSizeMB: 500 // 500MB file size limit
    },
    
    features: {
      // All features included
      basicChat: true,
      questionGeneration: true,
      pdfExport: true,
      curriculumAlignment: true,
      desmosGraphing: true,
      solutionKeys: true,
      unlimitedChat: true,
      automaticGrading: true,
      advancedCollaboration: true,
      lessonPlanGeneration: true,
      prioritySupport: true,
      advancedAnalytics: true,
      customBranding: true
    },
    
    stripe: {
      priceId: null,
      productId: null
    }
  }
};

// Helper functions for working with subscription plans
export const SubscriptionUtils = {
  /**
   * Get plan configuration by plan ID
   * @param {string} planId - The plan ID (free, premium, enterprise)
   * @returns {object|null} Plan configuration or null if not found
   */
  getPlan(planId) {
    return SUBSCRIPTION_PLANS[planId] || null;
  },

  /**
   * Check if a user can access a specific feature
   * @param {string} planId - User's current plan
   * @param {string} feature - Feature to check
   * @returns {boolean} Whether the feature is available
   */
  hasFeature(planId, feature) {
    const plan = this.getPlan(planId);
    return plan ? plan.features[feature] === true : false;
  },

  /**
   * Get usage limit for a specific metric
   * @param {string} planId - User's current plan
   * @param {string} limitType - Type of limit to check
   * @returns {number} Limit value (-1 for unlimited, 0 for not allowed)
   */
  getLimit(planId, limitType) {
    const plan = this.getPlan(planId);
    return plan ? plan.limits[limitType] : 0;
  },

  /**
   * Check if usage is within limits
   * @param {string} planId - User's current plan
   * @param {string} limitType - Type of limit to check
   * @param {number} currentUsage - Current usage count
   * @returns {object} Object with isAllowed, limit, remaining
   */
  checkLimit(planId, limitType, currentUsage) {
    const limit = this.getLimit(planId, limitType);
    
    // -1 means unlimited
    if (limit === -1) {
      return {
        isAllowed: true,
        limit: -1,
        remaining: -1,
        isUnlimited: true
      };
    }
    
    // 0 means not allowed
    if (limit === 0) {
      return {
        isAllowed: false,
        limit: 0,
        remaining: 0,
        isUnlimited: false
      };
    }
    
    // Check against limit
    const remaining = Math.max(0, limit - currentUsage);
    return {
      isAllowed: currentUsage < limit,
      limit,
      remaining,
      isUnlimited: false
    };
  },

  /**
   * Get all available plans (excluding disabled ones)
   * @returns {array} Array of available plan configurations
   */
  getAvailablePlans() {
    return Object.values(SUBSCRIPTION_PLANS).filter(plan => 
      plan.enabled !== false
    );
  },

  /**
   * Check if a plan exists and is available
   * @param {string} planId - Plan ID to check
   * @returns {boolean} Whether the plan is available
   */
  isPlanAvailable(planId) {
    const plan = this.getPlan(planId);
    return plan && plan.enabled !== false;
  },

  /**
   * Get plan comparison data for pricing pages
   * @returns {array} Array of plans with comparison data
   */
  getPlanComparison() {
    return this.getAvailablePlans().map(plan => ({
      id: plan.id,
      name: plan.displayName,
      price: plan.price,
      currency: plan.currency,
      interval: plan.interval,
      description: plan.description,
      features: Object.entries(plan.features)
        .filter(([_, enabled]) => enabled)
        .map(([feature, _]) => feature),
      limits: plan.limits,
      isPopular: plan.id === 'premium' // Mark premium as popular
    }));
  }
};

// Export individual plans for convenience
export const FREE_PLAN = SUBSCRIPTION_PLANS.free;
export const PREMIUM_PLAN = SUBSCRIPTION_PLANS.premium;
export const ENTERPRISE_PLAN = SUBSCRIPTION_PLANS.enterprise;

// Export plan IDs as constants to avoid typos
export const PLAN_IDS = {
  FREE: 'free',
  PREMIUM: 'premium',
  ENTERPRISE: 'enterprise'
};
