// frontend/src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const navigate = useNavigate();

  // Function to load subscription data
  const loadSubscriptionData = useCallback(async () => {
    if (!isLoggedIn) return;
    
    const token = localStorage.getItem('token');
    if (!token) return;

    setSubscriptionLoading(true);
    try {
      // Load both subscription data and usage stats in parallel
      const [subscriptionResponse, usageResponse] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_BASE_URL}/subscription/me`, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }),
        fetch(`${import.meta.env.VITE_API_BASE_URL}/usage/stats`, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      ]);
      
      let subscriptionData = null;
      let usageData = null;

      if (subscriptionResponse.ok) {
        const subData = await subscriptionResponse.json();
        subscriptionData = subData.data;
      } else {
        console.error('Failed to load subscription data:', subscriptionResponse.status, subscriptionResponse.statusText);
      }

      if (usageResponse.ok) {
        usageData = await usageResponse.json();
      } else {
        console.error('Failed to load usage data:', usageResponse.status, usageResponse.statusText);
      }

      // Merge the data for backwards compatibility
      if (usageData) {
        // Transform usage data to match the expected format
        const transformedUsage = {
          chatRequestsThisMonth: {
            current: usageData.usageStats?.chatRequests?.used || 0,
            limit: usageData.usageStats?.chatRequests?.limit,
            remaining: usageData.usageStats?.chatRequests?.remaining,
            percentage: usageData.usageStats?.chatRequests?.percentage || 0,
            isUnlimited: usageData.usageStats?.chatRequests?.limit === -1,
            isOverLimit: (usageData.usageStats?.chatRequests?.remaining === 0 && usageData.usageStats?.chatRequests?.limit !== -1) || false
          },
          coursesCreated: {
            current: usageData.usageStats?.coursesCreated?.used || 0,
            limit: usageData.usageStats?.coursesCreated?.limit,
            remaining: usageData.usageStats?.coursesCreated?.remaining,
            percentage: usageData.usageStats?.coursesCreated?.percentage || 0,
            isUnlimited: usageData.usageStats?.coursesCreated?.limit === -1,
            isOverLimit: (usageData.usageStats?.coursesCreated?.remaining === 0 && usageData.usageStats?.coursesCreated?.limit !== -1) || false
          },
          fileUploadsThisMonth: {
            current: usageData.usageStats?.fileUploads?.used || 0,
            limit: usageData.usageStats?.fileUploads?.limit,
            remaining: usageData.usageStats?.fileUploads?.remaining,
            percentage: usageData.usageStats?.fileUploads?.percentage || 0,
            isUnlimited: usageData.usageStats?.fileUploads?.limit === -1,
            isOverLimit: (usageData.usageStats?.fileUploads?.remaining === 0 && usageData.usageStats?.fileUploads?.limit !== -1) || false
          },
          curriculumUploadsThisMonth: {
            current: usageData.usageStats?.curriculumUploads?.used || 0,
            limit: usageData.usageStats?.curriculumUploads?.limit,
            remaining: usageData.usageStats?.curriculumUploads?.remaining,
            percentage: usageData.usageStats?.curriculumUploads?.percentage || 0,
            isUnlimited: usageData.usageStats?.curriculumUploads?.limit === -1,
            isOverLimit: (usageData.usageStats?.curriculumUploads?.remaining === 0 && usageData.usageStats?.curriculumUploads?.limit !== -1) || false
          },
          maxCollaboratorsPerQuiz: {
            current: usageData.usageStats?.maxCollaboratorsPerQuiz?.used || 0,
            limit: usageData.usageStats?.maxCollaboratorsPerQuiz?.limit || 1,
            remaining: usageData.usageStats?.maxCollaboratorsPerQuiz?.remaining || 1,
            percentage: usageData.usageStats?.maxCollaboratorsPerQuiz?.percentage || 0,
            isUnlimited: usageData.usageStats?.maxCollaboratorsPerQuiz?.limit === -1,
            isOverLimit: false // This will be checked dynamically
          }
        };

        // Create subscription data if it doesn't exist
        if (!subscriptionData) {
          subscriptionData = {
            subscription: {
              plan: usageData.subscriptionPlan || 'free',
              status: usageData.subscriptionStatus || 'active'
            },
            planDetails: {
              features: usageData.features || {}
            }
          };
        }

        subscriptionData.usage = transformedUsage;
        subscriptionData.resetInfo = usageData.resetInfo;
      }

      setSubscription(subscriptionData);
    } catch (error) {
      console.error('Error loading subscription data:', error);
      setSubscription(null);
    } finally {
      setSubscriptionLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setUser(null);
        setIsLoggedIn(false);
        setLoading(false);
        // Don't redirect if we're already on a public route
        const publicRoutes = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];
        const isPublicRoute = publicRoutes.some(route => window.location.pathname.startsWith(route));
        if (!isPublicRoute) {
            navigate('/login');
        }
        return;
      }

      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/me`, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        const data = await response.json();
        if (!response.ok) {
          console.error('Auth check failed:', response.status, response.statusText, data);
          throw new Error(data.message || 'Your session has expired. Please sign in again.');
        }
        setUser(data);
        setIsLoggedIn(true);
        
        // Check if onboarding is completed and redirect if not
        if (!data.onboardingCompleted && window.location.pathname !== '/onboarding') {
          navigate('/onboarding');
        }
      } catch (error) {
        console.error('Auth check failed:', error.message);
        // Only remove token if it's an authentication error (401)
        if (error.message.includes('expired') || error.message.includes('sign in')) {
          localStorage.removeItem('token');
          setUser(null);
          setIsLoggedIn(false);
          setSubscription(null);
          
          const publicRoutes = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];
          const isPublicRoute = publicRoutes.some(route => window.location.pathname.startsWith(route));
          if (!isPublicRoute) {
              navigate('/login');
          }
        }
      } finally {
        setLoading(false);
      }
    }
    
    loadUser();
  }, [navigate]);

  // Load subscription data when user logs in
  useEffect(() => {
    if (isLoggedIn) {
      loadSubscriptionData();
    }
  }, [isLoggedIn, loadSubscriptionData]);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
    setIsLoggedIn(true);
    
    // Check if onboarding is completed
    if (!userData.onboardingCompleted) {
      navigate('/onboarding');
    } else {
      navigate('/');
    }
    // Subscription data will be loaded by the useEffect
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsLoggedIn(false);
    setSubscription(null);

    const publicRoutes = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];
    if (!publicRoutes.some(route => window.location.pathname.startsWith(route))) {
        navigate('/login');
      }
  };

  // Subscription helper functions
  const hasFeature = useCallback((featureName) => {
    if (!subscription || !subscription.planDetails) return false;
    return subscription.planDetails.features[featureName] === true;
  }, [subscription]);

  const getUsageInfo = useCallback((usageType) => {
    if (!subscription || !subscription.usage) return null;
    return subscription.usage[usageType] || null;
  }, [subscription]);

  const canUseFeature = useCallback((usageType) => {
    const usageInfo = getUsageInfo(usageType);
    if (!usageInfo) return false;
    return !usageInfo.isOverLimit;
  }, [getUsageInfo]);

  const refreshSubscription = useCallback(async () => {
    await loadSubscriptionData();
  }, [loadSubscriptionData]);

  const isNearLimit = useCallback((usageType, threshold = 80) => {
    const usageInfo = getUsageInfo(usageType);
    if (!usageInfo || usageInfo.isUnlimited) return false;
    return usageInfo.percentage >= threshold;
  }, [getUsageInfo]);

  const value = {
    // User authentication
    user,
    isLoggedIn,
    loading,
    login,
    logout,
    setUser,
    
    // Subscription data
    subscription,
    subscriptionLoading,
    refreshSubscription,
    
    // Subscription helper functions
    hasFeature,
    getUsageInfo,
    canUseFeature,
    isNearLimit,
    
    // Computed subscription properties for easy access
    currentPlan: subscription?.subscription?.plan || 'free',
    planName: subscription?.planDetails?.name || 'Free Plan',
    isFreePlan: subscription?.subscription?.plan === 'free' || !subscription,
    isPremiumPlan: subscription?.subscription?.plan === 'premium',
    subscriptionStatus: subscription?.subscription?.status || 'active',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

// Custom hook specifically for subscription features
export function useSubscription() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('This feature requires authentication. Please log in to continue.');
  }
  
  return {
    // Subscription data
    subscription: context.subscription,
    subscriptionLoading: context.subscriptionLoading,
    refreshSubscription: context.refreshSubscription,
    
    // Plan information
    currentPlan: context.currentPlan,
    planName: context.planName,
    isFreePlan: context.isFreePlan,
    isPremiumPlan: context.isPremiumPlan,
    subscriptionStatus: context.subscriptionStatus,
    
    // Helper functions
    hasFeature: context.hasFeature,
    getUsageInfo: context.getUsageInfo,
    canUseFeature: context.canUseFeature,
    isNearLimit: context.isNearLimit,
    
    // Quick access to common usage info
    chatUsage: context.getUsageInfo('chatRequestsThisMonth'),
    courseUsage: context.getUsageInfo('coursesCreated'),
    curriculumUsage: context.getUsageInfo('curriculumUploadsThisMonth'),
  };
}