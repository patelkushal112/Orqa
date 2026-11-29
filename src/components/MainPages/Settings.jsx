import React, { useState, useRef } from 'react';
import { useAuth, useSubscription } from '../../context/AuthContext';
import { FiUser, FiMail, FiLock, FiTrash2, FiEdit3, FiCamera, FiSave, FiX, FiCalendar, FiUsers, FiSettings, FiCheck, FiEye, FiEyeOff, FiCreditCard, FiTrendingUp, FiStar, FiZap, FiShield, FiArrowRight, FiRefreshCw, FiBookOpen } from 'react-icons/fi';
import { GiMale, GiFemale } from 'react-icons/gi';
import ExpandableSidebar from '../Sidebars/ExpandableSidebar';
import Avatar from '../Utilities/Avatar';
import { ConfirmModal } from '../Utilities/Modal';

const Settings = () => {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  const handleProfileUpdate = (updatedUser) => {
    setUser(updatedUser);
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100 text-gray-800">
        Loading user data...
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileSection user={user} onProfileUpdate={handleProfileUpdate} />;
      case 'teaching':
        return <TeachingSection user={user} onProfileUpdate={handleProfileUpdate} />;
      case 'subscription':
        return <SubscriptionSection />;
      case 'password':
        return <PasswordSection />;
      case 'delete':
        return <DeleteSection />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <ExpandableSidebar />
      <div className="ml-[60px] flex justify-center p-4 md:p-8">
        <div className="w-full max-w-5xl">
          {/* Modern Header */}
          <header className="mb-8">
            <div className="bg-white rounded-2xl shadow-lg border border-white/20 p-8 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] flex items-center justify-center shadow-lg mr-4">
                    <FiSettings className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Settings</h1>
                    <p className="text-gray-500 text-sm">Manage your account preferences</p>
                  </div>
                </div>
              </div>
              
              {/* Modern Navigation Tabs */}
              <nav className="relative">
                <div className="flex space-x-1 bg-gray-100/50 rounded-xl p-1.5">
                  <button
                    onClick={() => setActiveTab('profile')}
                    className={`
                      relative flex items-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-300 ease-out
                      ${activeTab === 'profile'
                        ? 'bg-white text-[#9f76ff] shadow-md transform scale-105'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                      }
                    `}
                  >
                    <FiUser className="mr-2 w-4 h-4" />
                    Profile
                    {activeTab === 'profile' && (
                      <div className="absolute inset-0 bg-gradient-to-r from-[#9f76ff]/5 to-[#8b65e6]/5 rounded-lg"></div>
                    )}
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('teaching')}
                    className={`
                      relative flex items-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-300 ease-out
                      ${activeTab === 'teaching'
                        ? 'bg-white text-[#9f76ff] shadow-md transform scale-105'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                      }
                    `}
                  >
                    <FiBookOpen className="mr-2 w-4 h-4" />
                    Teaching
                    {activeTab === 'teaching' && (
                      <div className="absolute inset-0 bg-gradient-to-r from-[#9f76ff]/5 to-[#8b65e6]/5 rounded-lg"></div>
                    )}
                  </button>

                  <button
                    onClick={() => setActiveTab('subscription')}
                    className={`
                      relative flex items-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-300 ease-out
                      ${activeTab === 'subscription'
                        ? 'bg-white text-[#9f76ff] shadow-md transform scale-105'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                      }
                    `}
                  >
                    <FiCreditCard className="mr-2 w-4 h-4" />
                    Subscription
                    {activeTab === 'subscription' && (
                      <div className="absolute inset-0 bg-gradient-to-r from-[#9f76ff]/5 to-[#8b65e6]/5 rounded-lg"></div>
                    )}
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('password')}
                    className={`
                      relative flex items-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-300 ease-out
                      ${activeTab === 'password'
                        ? 'bg-white text-[#9f76ff] shadow-md transform scale-105'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                      }
                    `}
                  >
                    <FiLock className="mr-2 w-4 h-4" />
                    Security
                    {activeTab === 'password' && (
                      <div className="absolute inset-0 bg-gradient-to-r from-[#9f76ff]/5 to-[#8b65e6]/5 rounded-lg"></div>
                    )}
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('delete')}
                    className={`
                      relative flex items-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-300 ease-out ml-auto
                      ${activeTab === 'delete'
                        ? 'bg-white text-red-600 shadow-md transform scale-105 border border-red-200'
                        : 'text-gray-600 hover:text-red-600 hover:bg-red-50/50'
                      }
                    `}
                  >
                    <FiTrash2 className="mr-2 w-4 h-4" />
                    Danger Zone
                    {activeTab === 'delete' && (
                      <div className="absolute inset-0 bg-gradient-to-r from-red-50/20 to-red-50/10 rounded-lg"></div>
                    )}
                  </button>
                </div>
              </nav>
            </div>
          </header>

          {/* Content with fade transition */}
          <main className="animate-fade-in">
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  );
};

const SubscriptionSection = () => {
  const {
    subscription,
    subscriptionLoading,
    refreshSubscription,
    currentPlan,
    planName,
    isFreePlan,
    isPremiumPlan,
    chatUsage,
    courseUsage,
    curriculumUsage
  } = useSubscription();


  const [isRefreshing, setIsRefreshing] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => {
      setMessage({ text: '', type: '' });
    }, 3000);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshSubscription();
      showMessage('Subscription data refreshed!', 'success');
    } catch (error) {
      showMessage('Failed to refresh subscription data', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const UsageBar = ({ usage, label, icon: Icon, color = 'purple' }) => {
    if (!usage) return null;

    const percentage = usage.isUnlimited ? 0 : usage.percentage;
    const isNearLimit = usage.percentage >= 80;
    const barColor = usage.isUnlimited 
      ? 'bg-green-500' 
      : isNearLimit 
        ? 'bg-orange-500' 
        : usage.isOverLimit 
          ? 'bg-red-500' 
          : `bg-${color}-500`;

    return (
      <div className="bg-gray-50/50 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center">
            <Icon className={`w-4 h-4 mr-2 text-${color}-600`} />
            <span className="text-sm font-medium text-gray-700">{label}</span>
          </div>
          <div className="text-right">
            {usage.isUnlimited ? (
              <span className="text-sm font-semibold text-green-600">Unlimited</span>
            ) : (
              <span className="text-sm font-semibold text-gray-900">
                {usage.current} / {usage.limit}
              </span>
            )}
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: `${Math.min(100, percentage)}%` }}
          ></div>
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">
            {usage.isUnlimited ? 'No limits' : `${usage.remaining} remaining`}
          </span>
          {!usage.isUnlimited && (
            <span className={`font-medium ${isNearLimit ? 'text-orange-600' : usage.isOverLimit ? 'text-red-600' : 'text-gray-500'}`}>
              {percentage}%
            </span>
          )}
        </div>
      </div>
    );
  };

  if (subscriptionLoading && !subscription) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#9f76ff]"></div>
        <span className="ml-3 text-gray-600">Loading subscription data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success/Error Message */}
      {message.text && (
        <div className={`
          p-4 rounded-xl border animate-fade-in
          ${message.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800' 
            : 'bg-red-50 border-red-200 text-red-800'
          }
        `}>
          <div className="flex items-center">
            {message.type === 'success' ? 
              <FiCheck className="w-5 h-5 mr-2" /> : 
              <FiX className="w-5 h-5 mr-2" />
            }
            <span className="font-medium">{message.text}</span>
          </div>
        </div>
      )}

      {/* Current Plan Overview */}
      <div className="bg-white rounded-2xl shadow-lg border border-white/20 overflow-hidden backdrop-blur-sm">
        <div className="bg-gradient-to-r from-[#9f76ff]/5 via-[#9f76ff]/3 to-transparent p-6 border-b border-gray-100/80">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] flex items-center justify-center shadow-lg mr-3">
                <FiCreditCard className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Current Plan</h3>
                <p className="text-gray-500 text-sm">Manage your subscription and usage</p>
              </div>
            </div>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center px-3 py-2 text-gray-600 hover:text-[#9f76ff] hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            >
              <FiRefreshCw className={`w-4 h-4 mr-1 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Plan Info */}
            <div className="lg:col-span-1">
              <div className="text-center p-6 bg-gradient-to-br from-[#9f76ff]/5 to-[#8b65e6]/5 rounded-xl border border-[#9f76ff]/10">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                  isFreePlan 
                    ? 'bg-gray-100 text-gray-600' 
                    : 'bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] text-white'
                }`}>
                  {isFreePlan ? <FiShield className="w-8 h-8" /> : <FiStar className="w-8 h-8" />}
                </div>
                <h4 className="text-2xl font-bold text-gray-900 mb-1">{planName}</h4>
                <p className="text-gray-600 text-sm mb-4">
                  {isFreePlan ? 'Free forever' : subscription?.planDetails?.description}
                </p>
                
                {subscription?.billing && (
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>Usage resets in {subscription.billing.daysUntilReset} days</p>
                    <p>Next reset: {formatDate(subscription.billing.nextReset)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Usage Stats */}
            <div className="lg:col-span-2 space-y-4">
              <h5 className="text-lg font-semibold text-gray-900 mb-4">Usage Overview</h5>
              
              {subscriptionLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(3)].map((_, index) => (
                    <div key={index} className="bg-gray-50/50 rounded-xl p-4">
                      <div className="animate-pulse">
                        <div className="flex items-center justify-between mb-2">
                          <div className="h-4 bg-gray-200 rounded w-24"></div>
                          <div className="h-4 bg-gray-200 rounded w-16"></div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-1"></div>
                        <div className="flex justify-between">
                          <div className="h-3 bg-gray-200 rounded w-20"></div>
                          <div className="h-3 bg-gray-200 rounded w-12"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <UsageBar 
                    usage={chatUsage} 
                    label="Chat Requests" 
                    icon={FiZap} 
                    color="purple" 
                  />
                  <UsageBar 
                    usage={courseUsage} 
                    label="Courses Created" 
                    icon={FiUsers} 
                    color="purple" 
                  />
                  <UsageBar 
                    usage={curriculumUsage} 
                    label="Curriculum Uploads" 
                    icon={FiBookOpen} 
                    color="purple" 
                  />
                </div>
              )}
              
              {isFreePlan && (chatUsage?.isNearLimit || courseUsage?.isNearLimit || curriculumUsage?.isNearLimit) && (
                <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                  <div className="flex items-start">
                    <FiTrendingUp className="w-5 h-5 text-orange-600 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <h6 className="font-medium text-orange-800">You're approaching your limits</h6>
                      <p className="text-sm text-orange-700 mt-1">
                        Upgrade to Premium for unlimited access to all features.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Plan Comparison */}
      {isFreePlan && (
        <div className="bg-white rounded-2xl shadow-lg border border-white/20 overflow-hidden backdrop-blur-sm">
          <div className="bg-gradient-to-r from-[#9f76ff]/5 via-[#9f76ff]/3 to-transparent p-6 border-b border-gray-100/80">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] flex items-center justify-center shadow-lg mr-3">
                <FiTrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Upgrade to Premium</h3>
                <p className="text-gray-500 text-sm">Unlock unlimited access and advanced features</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Free Plan */}
              <div className="p-6 border-2 border-gray-200 rounded-xl">
                <div className="text-center mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Free Plan</h4>
                  <div className="text-3xl font-bold text-gray-900 mb-1">$0</div>
                  <p className="text-gray-500 text-sm">Forever free</p>
                </div>
                
                <ul className="space-y-3">
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>50 Chat requests/month</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>5 Courses</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>1 Curriculum Upload/month</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>1 Collaborator per Quiz</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>PDF Export</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>Solution Key Generation</span>
                  </li>
                </ul>
              </div>

              {/* Premium Plan */}
              <div className="p-6 border-2 border-[#9f76ff] rounded-xl bg-gradient-to-br from-[#9f76ff]/5 to-[#8b65e6]/5 relative">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] text-white px-4 py-1 rounded-full text-xs font-medium">
                    Most Popular
                  </span>
                </div>
                
                <div className="text-center mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Premium Plan</h4>
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    Coming Soon
                    {/* <span className="text-base font-normal text-gray-500">/month</span> */}
                  </div>
                  <p className="text-gray-500 text-sm">Everything you need</p>
                </div>
                
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span><strong>Unlimited</strong> chat requests</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span><strong>Unlimited</strong> courses</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span><strong>Unlimited</strong> curriculum uploads</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>Advanced grading features</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>Priority support</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <FiCheck className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                    <span>Unlimited collaborators</span>
                  </li>
                </ul>

                <button
                  onClick={() => showMessage('Stripe integration coming soon!', 'success')}
                  className="w-full py-3 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] text-white rounded-xl font-semibold hover:from-[#8b65e6] hover:to-[#7f5bd1] transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center justify-center"
                >
                  <span>Upgrade to Premium</span>
                  <FiArrowRight className="ml-2 w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Premium Plan Features */}
      {isPremiumPlan && (
        <div className="bg-white rounded-2xl shadow-lg border border-white/20 overflow-hidden backdrop-blur-sm">
          <div className="bg-gradient-to-r from-green-50/80 via-green-50/60 to-transparent p-6 border-b border-green-100/80">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg mr-3">
                <FiStar className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-green-900">Premium Features</h3>
                <p className="text-green-600 text-sm">You have access to all premium features</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { icon: FiZap, title: 'Unlimited Chat', desc: 'No limits on AI conversations' },
                { icon: FiUsers, title: 'Unlimited Courses', desc: 'Create as many courses as you need' },
                { icon: FiBookOpen, title: 'Unlimited Curriculum', desc: 'Upload unlimited curriculum files' },
                { icon: FiShield, title: 'Advanced Grading', desc: 'Automated grading features' },
                { icon: FiUsers, title: 'Collaboration', desc: 'Share and collaborate on quizzes' },
                { icon: FiSettings, title: 'Priority Support', desc: 'Get help when you need it' }
              ].map((feature, index) => (
                <div key={index} className="flex items-start p-4 bg-green-50/50 rounded-xl">
                  <feature.icon className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <h6 className="font-medium text-green-900 text-sm">{feature.title}</h6>
                    <p className="text-green-700 text-xs mt-1">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ProfileSection = ({ user, onProfileUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        birthDate: user.birthDate ? user.birthDate.slice(0,10) : '',
        sex: user.sex || '',
    });
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    const fileInputRef = useRef(null);

    const formatBirthDate = (isoString) => {
        if (!isoString) return '';
        const d = new Date(isoString);
        const localDate = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
        return localDate.toLocaleDateString();
    };

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => {
            setMessage({ text: '', type: '' });
        }, 2000);
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploadingImage(true);
        const uploadFormData = new FormData();
        uploadFormData.append('profilePicture', file);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/users/upload-profile-picture`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: uploadFormData,
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Profile picture updated successfully!', 'success');
                onProfileUpdate({ ...user, profilePictureUrl: data.profilePictureUrl });
            } else {
                showMessage(data.message || 'Failed to update profile picture.', 'error');
            }
        } catch (error) {
            showMessage('An error occurred. Please try again.', 'error');
        } finally {
            setIsUploadingImage(false);
        }
    };

    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });
        setIsLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/users/update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Profile updated successfully!', 'success');
                onProfileUpdate(data.user);
                setIsEditing(false);
            } else {
                showMessage(data.message || 'Failed to update profile.', 'error');
            }
        } catch (error) {
            showMessage('An error occurred. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-white/20 overflow-hidden backdrop-blur-sm">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#9f76ff]/5 via-[#9f76ff]/3 to-transparent p-6 border-b border-gray-100/80">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] flex items-center justify-center shadow-lg mr-3">
                                <FiUser className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">Profile Information</h3>
                                <p className="text-gray-500 text-sm">Manage your personal details</p>
                            </div>
                        </div>
                        {!isEditing ? (
                            <button 
                                type="button" 
                                onClick={() => setIsEditing(true)} 
                                className="
                                    flex items-center px-4 py-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] 
                                    text-white rounded-xl font-medium text-sm hover:from-[#8b65e6] hover:to-[#7f5bd1]
                                    transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
                                    shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:ring-offset-2
                                "
                            >
                                <FiEdit3 className="mr-2 w-4 h-4" />
                                Edit Profile
                            </button>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <button 
                                    type="button" 
                                    onClick={() => {setIsEditing(false); setFormData({
                                        firstName: user.firstName || '',
                                        lastName: user.lastName || '',
                                        email: user.email || '',
                                        birthDate: user.birthDate ? user.birthDate.slice(0,10) : '',
                                        sex: user.sex || '',
                                    });}}
                                    disabled={isLoading}
                                    className="
                                        flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 
                                        hover:bg-gray-100 rounded-xl font-medium text-sm
                                        transition-all duration-200 ease-out
                                        disabled:opacity-50 disabled:cursor-not-allowed
                                    "
                                >
                                    <FiX className="mr-2 w-4 h-4" />
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    form="profile-form"
                                    disabled={isLoading}
                                    className="
                                        flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 
                                        text-white rounded-xl font-medium text-sm hover:from-green-600 hover:to-green-700
                                        transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
                                        shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2
                                        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                                    "
                                >
                                    {isLoading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <FiSave className="mr-2 w-4 h-4" />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    <form id="profile-form" onSubmit={handleFormSubmit}>
                        <div className="flex flex-col lg:flex-row lg:items-start space-y-6 lg:space-y-0 lg:space-x-8">
                            {/* Avatar Section */}
                            <div className="flex flex-col items-center">
                                <div className="relative group">
                                    <Avatar user={user} size={120} />
                                    {/* Upload overlay */}
                                    <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                                        {isUploadingImage ? (
                                            <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                        ) : (
                                            <FiCamera className="w-8 h-8 text-white" />
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current.click()}
                                        disabled={isUploadingImage}
                                        className="
                                            absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] 
                                            text-white rounded-full hover:from-[#8b65e6] hover:to-[#7f5bd1]
                                            transition-all duration-200 ease-out transform hover:scale-110 active:scale-95
                                            shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:ring-offset-2
                                            disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                                            flex items-center justify-center
                                        "
                                    >
                                        {isUploadingImage ? (
                                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                        ) : (
                                            <FiCamera className="w-4 h-4" />
                                        )}
                                    </button>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                        className="hidden"
                                        accept="image/*"
                                        disabled={isUploadingImage}
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-2 text-center">
                                    Upload new photo
                                </p>
                            </div>

                            {/* Profile Details */}
                            <div className="flex-1">
                                {isEditing ? (
                                    <div className="space-y-6">
                                        {/* Name Row */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    First Name
                                                </label>
                                                <input 
                                                    type="text" 
                                                    name="firstName" 
                                                    value={formData.firstName} 
                                                    onChange={handleFormChange}
                                                    disabled={isLoading}
                                                    className="
                                                        w-full px-4 py-3 border border-gray-200 rounded-xl
                                                        focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
                                                        transition-all duration-200 ease-out
                                                        disabled:opacity-50 disabled:cursor-not-allowed
                                                        bg-gray-50/50 focus:bg-white
                                                        text-gray-900 placeholder-gray-400
                                                    "
                                                    placeholder="Enter first name"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Last Name
                                                </label>
                                                <input 
                                                    type="text" 
                                                    name="lastName" 
                                                    value={formData.lastName} 
                                                    onChange={handleFormChange}
                                                    disabled={isLoading}
                                                    className="
                                                        w-full px-4 py-3 border border-gray-200 rounded-xl
                                                        focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
                                                        transition-all duration-200 ease-out
                                                        disabled:opacity-50 disabled:cursor-not-allowed
                                                        bg-gray-50/50 focus:bg-white
                                                        text-gray-900 placeholder-gray-400
                                                    "
                                                    placeholder="Enter last name"
                                                />
                                            </div>
                                        </div>

                                        {/* Email */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Email Address
                                            </label>
                                            <input 
                                                type="email" 
                                                name="email" 
                                                value={formData.email} 
                                                onChange={handleFormChange}
                                                disabled={isLoading}
                                                className="
                                                    w-full px-4 py-3 border border-gray-200 rounded-xl
                                                    focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
                                                    transition-all duration-200 ease-out
                                                    disabled:opacity-50 disabled:cursor-not-allowed
                                                    bg-gray-50/50 focus:bg-white
                                                    text-gray-900 placeholder-gray-400
                                                "
                                                placeholder="Enter email address"
                                            />
                                        </div>

                                        {/* Birth Date and Gender Row */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Birth Date
                                                </label>
                                                <input 
                                                    type="date" 
                                                    name="birthDate" 
                                                    value={formData.birthDate} 
                                                    onChange={handleFormChange}
                                                    disabled={isLoading}
                                                    className="
                                                        w-full px-4 py-3 border border-gray-200 rounded-xl
                                                        focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
                                                        transition-all duration-200 ease-out
                                                        disabled:opacity-50 disabled:cursor-not-allowed
                                                        bg-gray-50/50 focus:bg-white
                                                        text-gray-900 placeholder-gray-400
                                                    "
                                                    placeholder="Enter birth date"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Gender
                                                </label>
                                                <select 
                                                    name="sex" 
                                                    value={formData.sex} 
                                                    onChange={handleFormChange}
                                                    disabled={isLoading}
                                                    className="
                                                        w-full px-4 py-3 border border-gray-200 rounded-xl
                                                        focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
                                                        transition-all duration-200 ease-out
                                                        disabled:opacity-50 disabled:cursor-not-allowed
                                                        bg-gray-50/50 focus:bg-white
                                                        text-gray-900
                                                    "
                                                >
                                                    <option value="">Select gender...</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {/* Display Mode */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="bg-gray-50/50 rounded-xl p-4">
                                                <div className="flex items-center mb-2">
                                                    <FiUser className="text-[#9f76ff] mr-3 w-5 h-5" />
                                                    <span className="font-medium text-gray-700 text-sm">Full Name</span>
                                                </div>
                                                <p className="text-gray-900 font-semibold text-lg">
                                                    {`${user.firstName || 'Not set'} ${user.lastName || ''}`.trim() || 'Not set'}
                                                </p>
                                            </div>
                                            
                                            <div className="bg-gray-50/50 rounded-xl p-4">
                                                <div className="flex items-center mb-2">
                                                    <FiMail className="text-[#9f76ff] mr-3 w-5 h-5" />
                                                    <span className="font-medium text-gray-700 text-sm">Email Address</span>
                                                </div>
                                                <p className="text-gray-900 font-semibold text-lg">
                                                    {user.email || 'Not set'}
                                                </p>
                                            </div>
                                            
                                            <div className="bg-gray-50/50 rounded-xl p-4">
                                                <div className="flex items-center mb-2">
                                                    <FiCalendar className="text-[#9f76ff] mr-3 w-5 h-5" />
                                                    <span className="font-medium text-gray-700 text-sm">Birth Date</span>
                                                </div>
                                                <p className="text-gray-900 font-semibold text-lg">
                                                    {user.birthDate ? formatBirthDate(user.birthDate) : 'Not set'}
                                                </p>
                                            </div>
                                            
                                            <div className="bg-gray-50/50 rounded-xl p-4">
                                                <div className="flex items-center mb-2">
                                                    {user.sex === 'Male' ? 
                                                        <GiMale className="text-[#9f76ff] mr-3 w-5 h-5" /> : 
                                                        user.sex === 'Female' ? 
                                                        <GiFemale className="text-[#9f76ff] mr-3 w-5 h-5" /> : 
                                                        <FiUsers className="text-[#9f76ff] mr-3 w-5 h-5" />
                                                    }
                                                    <span className="font-medium text-gray-700 text-sm">Gender</span>
                                                </div>
                                                <p className="text-gray-900 font-semibold text-lg">
                                                    {user.sex || 'Not set'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {/* Success/Error Message */}
            {message.text && (
                <div className={`
                    p-4 rounded-xl border animate-fade-in
                    ${message.type === 'success' 
                        ? 'bg-green-50 border-green-200 text-green-800' 
                        : 'bg-red-50 border-red-200 text-red-800'
                    }
                `}>
                    <div className="flex items-center">
                        {message.type === 'success' ? 
                            <FiCheck className="w-5 h-5 mr-2" /> : 
                            <FiX className="w-5 h-5 mr-2" />
                        }
                        <span className="font-medium">{message.text}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

const PasswordSection = () => {
    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => {
            setMessage({ text: '', type: '' });
        }, 2000);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const togglePasswordVisibility = (field) => {
        setShowPasswords(prev => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    const getPasswordStrength = (password) => {
        if (!password) return { score: 0, text: '', color: 'gray' };
        
        let score = 0;
        if (password.length >= 8) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        
        if (score <= 2) return { score, text: 'Weak', color: 'red' };
        if (score <= 3) return { score, text: 'Fair', color: 'yellow' };
        if (score <= 4) return { score, text: 'Good', color: 'blue' };
        return { score, text: 'Strong', color: 'green' };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });
        setIsLoading(true);

        if (formData.newPassword !== formData.confirmPassword) {
            showMessage('New passwords do not match.', 'error');
            setIsLoading(false);
            return;
        }

        if (formData.newPassword.length < 8) {
            showMessage('New password must be at least 8 characters long.', 'error');
            setIsLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/users/change-password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    currentPassword: formData.currentPassword,
                    newPassword: formData.newPassword,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Password changed successfully!', 'success');
                setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            } else {
                showMessage(data.message || 'Failed to change password.', 'error');
            }
        } catch (error) {
            showMessage('An error occurred. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const passwordStrength = getPasswordStrength(formData.newPassword);

    return (
        <div className="space-y-6">
            {/* Security Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-white/20 overflow-hidden backdrop-blur-sm">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#9f76ff]/5 via-[#9f76ff]/3 to-transparent p-6 border-b border-gray-100/80">
                    <div className="flex items-center">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] flex items-center justify-center shadow-lg mr-3">
                            <FiLock className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-gray-900">Security Settings</h3>
                            <p className="text-gray-500 text-sm">Update your password to keep your account secure</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Current Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Current Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPasswords.current ? "text" : "password"}
                                    name="currentPassword"
                                    value={formData.currentPassword}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                    className="
                                        w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl
                                        focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
                                        transition-all duration-200 ease-out
                                        disabled:opacity-50 disabled:cursor-not-allowed
                                        bg-gray-50/50 focus:bg-white
                                        text-gray-900 placeholder-gray-400
                                    "
                                    placeholder="Enter current password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => togglePasswordVisibility('current')}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showPasswords.current ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {/* New Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                New Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPasswords.new ? "text" : "password"}
                                    name="newPassword"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                    className="
                                        w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl
                                        focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
                                        transition-all duration-200 ease-out
                                        disabled:opacity-50 disabled:cursor-not-allowed
                                        bg-gray-50/50 focus:bg-white
                                        text-gray-900 placeholder-gray-400
                                    "
                                    placeholder="Enter new password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => togglePasswordVisibility('new')}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showPasswords.new ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                                </button>
                            </div>
                            
                            {/* Password Strength Indicator */}
                            {formData.newPassword && (
                                <div className="mt-2">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-gray-500">Password strength</span>
                                        <span className={`text-xs font-medium text-${passwordStrength.color}-600`}>
                                            {passwordStrength.text}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div 
                                            className={`h-2 rounded-full transition-all duration-300 bg-${passwordStrength.color}-500`}
                                            style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                                        ></div>
                                    </div>
                                    <div className="mt-2 text-xs text-gray-500">
                                        <p>Password should contain:</p>
                                        <ul className="list-disc list-inside mt-1 space-y-1">
                                            <li className={formData.newPassword.length >= 8 ? 'text-green-600' : 'text-gray-400'}>
                                                At least 8 characters
                                            </li>
                                            <li className={/[a-z]/.test(formData.newPassword) ? 'text-green-600' : 'text-gray-400'}>
                                                Lowercase letters
                                            </li>
                                            <li className={/[A-Z]/.test(formData.newPassword) ? 'text-green-600' : 'text-gray-400'}>
                                                Uppercase letters
                                            </li>
                                            <li className={/[0-9]/.test(formData.newPassword) ? 'text-green-600' : 'text-gray-400'}>
                                                Numbers
                                            </li>
                                            <li className={/[^A-Za-z0-9]/.test(formData.newPassword) ? 'text-green-600' : 'text-gray-400'}>
                                                Special characters
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Confirm New Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPasswords.confirm ? "text" : "password"}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                    className="
                                        w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl
                                        focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
                                        transition-all duration-200 ease-out
                                        disabled:opacity-50 disabled:cursor-not-allowed
                                        bg-gray-50/50 focus:bg-white
                                        text-gray-900 placeholder-gray-400
                                    "
                                    placeholder="Confirm new password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => togglePasswordVisibility('confirm')}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showPasswords.confirm ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                                </button>
                            </div>
                            
                            {/* Password Match Indicator */}
                            {formData.confirmPassword && (
                                <div className="mt-2">
                                    {formData.newPassword === formData.confirmPassword ? (
                                        <div className="flex items-center text-green-600 text-sm">
                                            <FiCheck className="w-4 h-4 mr-1" />
                                            Passwords match
                                        </div>
                                    ) : (
                                        <div className="flex items-center text-red-600 text-sm">
                                            <FiX className="w-4 h-4 mr-1" />
                                            Passwords don't match
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-center pt-4">
                            <button
                                type="submit"
                                disabled={isLoading || !formData.currentPassword || !formData.newPassword || !formData.confirmPassword}
                                className="
                                    px-8 py-3 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] 
                                    text-white rounded-xl font-medium hover:from-[#8b65e6] hover:to-[#7f5bd1]
                                    transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
                                    shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:ring-offset-2
                                    disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                                    flex items-center
                                "
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Updating Password...
                                    </>
                                ) : (
                                    <>
                                        <FiLock className="mr-2 w-4 h-4" />
                                        Update Password
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Success/Error Message */}
            {message.text && (
                <div className={`
                    p-4 rounded-xl border animate-fade-in
                    ${message.type === 'success' 
                        ? 'bg-green-50 border-green-200 text-green-800' 
                        : 'bg-red-50 border-red-200 text-red-800'
                    }
                `}>
                    <div className="flex items-center">
                        {message.type === 'success' ? 
                            <FiCheck className="w-5 h-5 mr-2" /> : 
                            <FiX className="w-5 h-5 mr-2" />
                        }
                        <span className="font-medium">{message.text}</span>
                    </div>
                </div>
            )}
        </div>
    );
};
  
const DeleteSection = () => {
    const { logout } = useAuth();
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isLoading, setIsLoading] = useState(false);

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => {
            setMessage({ text: '', type: '' });
        }, 2000);
    };

    const handleDelete = async () => {
        setMessage({ text: '', type: '' });
        setIsLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/users/delete`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Account deleted successfully!', 'success');
                setTimeout(() => {
                    logout();
                }, 2000);
            } else {
                showMessage(data.message || 'Failed to delete account.', 'error');
            }
        } catch (error) {
            showMessage('An error occurred. Please try again.', 'error');
        } finally {
            setIsLoading(false);
            setShowConfirmation(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Danger Zone Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-red-200/50 overflow-hidden backdrop-blur-sm">
                {/* Header */}
                <div className="bg-gradient-to-r from-red-50/80 via-red-50/60 to-transparent p-6 border-b border-red-100/80">
                    <div className="flex items-center">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg mr-3">
                            <FiTrash2 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-red-900">Danger Zone</h3>
                            <p className="text-red-600 text-sm">Permanently delete your account and all data</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    <div className="bg-gradient-to-r from-red-50 to-red-50/50 rounded-xl p-6 border border-red-100">
                        {/* Warning Section */}
                        <div className="mb-6">
                            <div className="flex items-start space-x-3 mb-4">
                                <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                    <FiX className="w-4 h-4 text-red-600" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-semibold text-red-900 mb-2">
                                        This action is irreversible
                                    </h4>
                                    <p className="text-red-700 text-sm leading-relaxed">
                                        Once you delete your account, there is no going back. All your data, including 
                                        courses, quizzes, and personal information will be permanently removed from our servers.
                                    </p>
                                </div>
                            </div>
                            
                            {/* What gets deleted */}
                            <div className="bg-white/80 rounded-lg p-4 border border-red-100">
                                <h5 className="font-medium text-red-900 mb-3">What will be deleted:</h5>
                                <ul className="space-y-2 text-sm text-red-700">
                                    <li className="flex items-center">
                                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-3"></div>
                                        Your profile and account information
                                    </li>
                                    <li className="flex items-center">
                                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-3"></div>
                                        All courses and quizzes you've created
                                    </li>
                                    <li className="flex items-center">
                                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-3"></div>
                                        Your progress and activity history
                                    </li>
                                    <li className="flex items-center">
                                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-3"></div>
                                        Access to shared quizzes and collaborations
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Delete Button */}
                        <div className="flex justify-center">
                            <button
                                onClick={() => setShowConfirmation(true)}
                                disabled={isLoading}
                                className="
                                    px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 
                                    text-white rounded-xl font-semibold hover:from-red-700 hover:to-red-800
                                    transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
                                    shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2
                                    disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                                    flex items-center
                                "
                            >
                                <FiTrash2 className="mr-2 w-4 h-4" />
                                Delete My Account Permanently
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Success/Error Message */}
            {message.text && (
                <div className={`
                    p-4 rounded-xl border animate-fade-in
                    ${message.type === 'success' 
                        ? 'bg-green-50 border-green-200 text-green-800' 
                        : 'bg-red-50 border-red-200 text-red-800'
                    }
                `}>
                    <div className="flex items-center">
                        {message.type === 'success' ? 
                            <FiCheck className="w-5 h-5 mr-2" /> : 
                            <FiX className="w-5 h-5 mr-2" />
                        }
                        <span className="font-medium">{message.text}</span>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            <ConfirmModal
                isOpen={showConfirmation}
                onClose={() => !isLoading && setShowConfirmation(false)}
                onConfirm={handleDelete}
                title="Delete Account"
                message="This action cannot be undone. Your account and all associated data will be permanently deleted."
                confirmText="Yes, Delete My Account"
                cancelText="Cancel"
                variant="danger"
                isLoading={isLoading}
                icon={<FiUser className="w-5 h-5 text-white" />}
            />
        </div>
    );
};
  
const TeachingSection = ({ user, onProfileUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        institution: user.institution || {
            name: '',
            type: '',
            role: ''
        },
        coursesTaught: user.coursesTaught || [{
            name: '',
            subject: '',
            level: '',
            description: ''
        }],
        teachingPreferences: {
            preferredTeachingStyle: user.teachingPreferences?.preferredTeachingStyle || '',
            challengeAreas: Array.isArray(user.teachingPreferences?.challengeAreas) 
                ? user.teachingPreferences.challengeAreas.join(', ') 
                : user.teachingPreferences?.challengeAreas || '',
            toolsUsed: Array.isArray(user.teachingPreferences?.toolsUsed) 
                ? user.teachingPreferences.toolsUsed.join(', ') 
                : user.teachingPreferences?.toolsUsed || ''
        }
    });

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => {
            setMessage({ text: '', type: '' });
        }, 3000);
    };

    const handleInputChange = (section, field, value, index = null) => {
        setFormData(prev => {
            if (index !== null && Array.isArray(prev[section])) {
                const newArray = [...prev[section]];
                newArray[index] = { ...newArray[index], [field]: value };
                return { ...prev, [section]: newArray };
            } else if (section === 'institution') {
                return {
                    ...prev,
                    institution: { ...prev.institution, [field]: value }
                };
            } else if (section === 'teachingPreferences') {
                return {
                    ...prev,
                    teachingPreferences: {
                        ...prev.teachingPreferences,
                        [field]: value
                    }
                };
            }
            return { ...prev, [section]: { ...prev[section], [field]: value } };
        });
    };

    const addCourse = () => {
        setFormData(prev => ({
            ...prev,
            coursesTaught: [
                ...prev.coursesTaught,
                { name: '', subject: '', level: '', description: '' }
            ]
        }));
    };

    const removeCourse = (index) => {
        setFormData(prev => ({
            ...prev,
            coursesTaught: prev.coursesTaught.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/onboarding`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    institution: formData.institution,
                    coursesTaught: formData.coursesTaught,
                    teachingPreferences: {
                        preferredTeachingStyle: formData.teachingPreferences.preferredTeachingStyle,
                        challengeAreas: typeof formData.teachingPreferences.challengeAreas === 'string' 
                            ? formData.teachingPreferences.challengeAreas.split(',').map(item => item.trim()).filter(item => item)
                            : formData.teachingPreferences.challengeAreas,
                        toolsUsed: typeof formData.teachingPreferences.toolsUsed === 'string'
                            ? formData.teachingPreferences.toolsUsed.split(',').map(item => item.trim()).filter(item => item)
                            : formData.teachingPreferences.toolsUsed
                    },
                    onboardingCompleted: true
                }),
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Teaching information updated successfully!', 'success');
                onProfileUpdate(data.user);
                setIsEditing(false);
            } else {
                showMessage(data.message || 'Failed to update teaching information.', 'error');
            }
        } catch (error) {
            showMessage('An error occurred. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Teaching Information Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-white/20 overflow-hidden backdrop-blur-sm">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#9f76ff]/5 via-[#9f76ff]/3 to-transparent p-6 border-b border-gray-100/80">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] flex items-center justify-center shadow-lg mr-3">
                                <FiBookOpen className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">Teaching Information</h3>
                                <p className="text-gray-500 text-sm">Manage your teaching profile and preferences</p>
                            </div>
                        </div>
                        {!isEditing ? (
                            <button 
                                onClick={() => setIsEditing(true)}
                                className="
                                    flex items-center px-4 py-2 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] 
                                    text-white rounded-xl font-medium text-sm hover:from-[#8b65e6] hover:to-[#7f5bd1]
                                    transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
                                    shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:ring-offset-2
                                "
                            >
                                <FiEdit3 className="mr-2 w-4 h-4" />
                                Edit Information
                            </button>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <button 
                                    onClick={() => {
                                        setIsEditing(false);
                                        setFormData({
                                            institution: user.institution || {
                                                name: '',
                                                type: '',
                                                role: ''
                                            },
                                            coursesTaught: user.coursesTaught || [{
                                                name: '',
                                                subject: '',
                                                level: '',
                                                description: ''
                                            }],
                                            teachingPreferences: {
                                                preferredTeachingStyle: user.teachingPreferences?.preferredTeachingStyle || '',
                                                challengeAreas: Array.isArray(user.teachingPreferences?.challengeAreas) 
                                                    ? user.teachingPreferences.challengeAreas.join(', ') 
                                                    : user.teachingPreferences?.challengeAreas || '',
                                                toolsUsed: Array.isArray(user.teachingPreferences?.toolsUsed) 
                                                    ? user.teachingPreferences.toolsUsed.join(', ') 
                                                    : user.teachingPreferences?.toolsUsed || ''
                                            }
                                        });
                                    }}
                                    disabled={isLoading}
                                    className="
                                        flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 
                                        hover:bg-gray-100 rounded-xl font-medium text-sm
                                        transition-all duration-200 ease-out
                                        disabled:opacity-50 disabled:cursor-not-allowed
                                    "
                                >
                                    <FiX className="mr-2 w-4 h-4" />
                                    Cancel
                                </button>
                                <button 
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={isLoading}
                                    className="
                                        flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 
                                        text-white rounded-xl font-medium text-sm hover:from-green-600 hover:to-green-700
                                        transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
                                        shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2
                                        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                                    "
                                >
                                    {isLoading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <FiSave className="mr-2 w-4 h-4" />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    {isEditing ? (
                        <form className="space-y-8">
                            {/* Institution Information */}
                            <div className="space-y-6">
                                <h4 className="text-lg font-semibold text-gray-900">Institution Information</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Institution Name
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.institution.name}
                                            onChange={(e) => handleInputChange('institution', 'name', e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                            placeholder="Enter your institution's name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Institution Type
                                        </label>
                                        <select
                                            value={formData.institution.type}
                                            onChange={(e) => handleInputChange('institution', 'type', e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                        >
                                            <option value="">Select institution type...</option>
                                            <option value="university">University</option>
                                            <option value="high_school">High School</option>
                                            <option value="middle_school">Middle School</option>
                                            <option value="elementary_school">Elementary School</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Your Role
                                        </label>
                                        <select
                                            value={formData.institution.role}
                                            onChange={(e) => handleInputChange('institution', 'role', e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                        >
                                            <option value="">Select your role...</option>
                                            <option value="professor">Professor</option>
                                            <option value="teacher">Teacher</option>
                                            <option value="teaching_assistant">Teaching Assistant</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Courses Information */}
                            <div className="space-y-6">
                                <h4 className="text-lg font-semibold text-gray-900">Courses Information</h4>
                                {formData.coursesTaught.map((course, index) => (
                                    <div key={index} className="p-4 bg-gray-50 rounded-xl space-y-4">
                                        <div className="flex justify-between items-center">
                                            <h5 className="text-md font-medium text-gray-900">Course {index + 1}</h5>
                                            {index > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeCourse(index)}
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    <FiX className="w-5 h-5" />
                                                </button>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Course Name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={course.name}
                                                    onChange={(e) => handleInputChange('coursesTaught', 'name', e.target.value, index)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                                    placeholder="e.g., Calculus I"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Subject
                                                </label>
                                                <input
                                                    type="text"
                                                    value={course.subject}
                                                    onChange={(e) => handleInputChange('coursesTaught', 'subject', e.target.value, index)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                                    placeholder="e.g., Mathematics"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Level
                                                </label>
                                                <input
                                                    type="text"
                                                    value={course.level}
                                                    onChange={(e) => handleInputChange('coursesTaught', 'level', e.target.value, index)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                                    placeholder="e.g., Introductory, Advanced"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Description
                                                </label>
                                                <input
                                                    type="text"
                                                    value={course.description}
                                                    onChange={(e) => handleInputChange('coursesTaught', 'description', e.target.value, index)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                                    placeholder="Brief description of the course"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={addCourse}
                                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:text-[#9f76ff] hover:border-[#9f76ff] transition-colors"
                                >
                                    + Add Another Course
                                </button>
                            </div>

                            {/* Teaching Preferences */}
                            <div className="space-y-6">
                                <h4 className="text-lg font-semibold text-gray-900">Teaching Preferences</h4>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Preferred Teaching Style
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.teachingPreferences.preferredTeachingStyle}
                                        onChange={(e) => handleInputChange('teachingPreferences', 'preferredTeachingStyle', e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                        placeholder="e.g., Interactive, Lecture-based, Project-based"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Challenge Areas (comma-separated)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.teachingPreferences.challengeAreas}
                                        onChange={(e) => handleInputChange('teachingPreferences', 'challengeAreas', e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                        placeholder="e.g., Student engagement, Time management, Assessment design"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Tools Used (comma-separated)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.teachingPreferences.toolsUsed}
                                        onChange={(e) => handleInputChange('teachingPreferences', 'toolsUsed', e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                        placeholder="e.g., LMS, Digital whiteboards, Online quizzes"
                                    />
                                </div>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-8">
                            {/* Institution Information Display */}
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-gray-900">Institution Information</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="bg-gray-50/50 rounded-xl p-4">
                                        <div className="text-sm font-medium text-gray-500 mb-1">Institution Name</div>
                                        <div className="text-gray-900">{user.institution?.name || 'Not set'}</div>
                                    </div>
                                    <div className="bg-gray-50/50 rounded-xl p-4">
                                        <div className="text-sm font-medium text-gray-500 mb-1">Institution Type</div>
                                        <div className="text-gray-900">
                                            {user.institution?.type ? (
                                                user.institution.type.split('_').map(word => 
                                                    word.charAt(0).toUpperCase() + word.slice(1)
                                                ).join(' ')
                                            ) : 'Not set'}
                                        </div>
                                    </div>
                                    <div className="bg-gray-50/50 rounded-xl p-4">
                                        <div className="text-sm font-medium text-gray-500 mb-1">Role</div>
                                        <div className="text-gray-900">
                                            {user.institution?.role ? (
                                                user.institution.role.split('_').map(word => 
                                                    word.charAt(0).toUpperCase() + word.slice(1)
                                                ).join(' ')
                                            ) : 'Not set'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Courses Information Display */}
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-gray-900">Courses Information</h4>
                                <div className="grid grid-cols-1 gap-4">
                                    {user.coursesTaught && user.coursesTaught.length > 0 ? (
                                        user.coursesTaught.map((course, index) => (
                                            <div key={index} className="bg-gray-50/50 rounded-xl p-4">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-500 mb-1">Course Name</div>
                                                        <div className="text-gray-900">{course.name}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-500 mb-1">Subject</div>
                                                        <div className="text-gray-900">{course.subject}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-500 mb-1">Level</div>
                                                        <div className="text-gray-900">{course.level}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-500 mb-1">Description</div>
                                                        <div className="text-gray-900">{course.description || 'No description'}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-gray-500 text-center py-4">No courses added yet</div>
                                    )}
                                </div>
                            </div>

                            {/* Teaching Preferences Display */}
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-gray-900">Teaching Preferences</h4>
                                <div className="grid grid-cols-1 gap-4">
                                    <div className="bg-gray-50/50 rounded-xl p-4">
                                        <div className="text-sm font-medium text-gray-500 mb-1">Preferred Teaching Style</div>
                                        <div className="text-gray-900">{user.teachingPreferences?.preferredTeachingStyle || 'Not set'}</div>
                                    </div>
                                    <div className="bg-gray-50/50 rounded-xl p-4">
                                        <div className="text-sm font-medium text-gray-500 mb-1">Challenge Areas</div>
                                        <div className="flex flex-wrap gap-2">
                                            {user.teachingPreferences?.challengeAreas?.length > 0 ? (
                                                user.teachingPreferences.challengeAreas.map((area, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-3 py-1 bg-[#9f76ff]/10 text-[#9f76ff] rounded-full text-sm"
                                                    >
                                                        {area}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-gray-500">No challenge areas specified</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="bg-gray-50/50 rounded-xl p-4">
                                        <div className="text-sm font-medium text-gray-500 mb-1">Tools Used</div>
                                        <div className="flex flex-wrap gap-2">
                                            {user.teachingPreferences?.toolsUsed?.length > 0 ? (
                                                user.teachingPreferences.toolsUsed.map((tool, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-3 py-1 bg-[#9f76ff]/10 text-[#9f76ff] rounded-full text-sm"
                                                    >
                                                        {tool}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-gray-500">No tools specified</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Success/Error Message */}
            {message.text && (
                <div className={`
                    p-4 rounded-xl border animate-fade-in
                    ${message.type === 'success' 
                        ? 'bg-green-50 border-green-200 text-green-800' 
                        : 'bg-red-50 border-red-200 text-red-800'
                    }
                `}>
                    <div className="flex items-center">
                        {message.type === 'success' ? 
                            <FiCheck className="w-5 h-5 mr-2" /> : 
                            <FiX className="w-5 h-5 mr-2" />
                        }
                        <span className="font-medium">{message.text}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Settings;
