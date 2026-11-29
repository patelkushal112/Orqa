// src/components/Sidebars/ExpandableSidebar.jsx

/**
 * @file ExpandableSidebar.jsx
 * @description Renders a feature-rich, expandable sidebar for main application navigation.
 * @highlight A responsive and animated sidebar that provides access to home, courses, shared content, settings, and logout functionality.
 *
 * This component features:
 * - **Expand/Collapse Functionality:** Smoothly animates between a collapsed (icon-only) and expanded (icon with text) state.
 * - **Dynamic Course List:** Fetches and displays a list of the user's courses under a collapsible "Home" section when the sidebar is expanded.
 * - **Active Route Highlighting:** Automatically highlights the current active navigation link.
 * - **Conditional Rendering:** Shows different logos and content based on the sidebar's expanded state.
 * - **Authentication Aware:** Displays a logout button only when the user is logged in.
 * - **Prop-driven Behavior:** The ability to expand can be disabled via the `allowExpanding` prop.
 *
 * @param {object} props - The properties passed to the component.
 * @param {boolean} [props.allowExpanding=true] - Determines if the sidebar can be expanded by the user. If false, it remains in its collapsed state.
 * @returns {JSX.Element} The rendered ExpandableSidebar component.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// ----------------------------------------------------------------
// Import Assets and Context
// ----------------------------------------------------------------

import { darkLogo, croppedLogoDark } from '../../assets';
import { useAuth, useSubscription } from '../../context/AuthContext';
import LimitModal from '../Utilities/LimitModal';
import Avatar from '../Utilities/Avatar';

// ----------------------------------------------------------------
// Import Icons
// ----------------------------------------------------------------

import {
  FiHome,
  FiSettings,
  FiLogOut,
  FiChevronDown,
  FiChevronUp,
  FiBookOpen,
  FiUsers,
  FiClipboard
} from 'react-icons/fi';
import { FaAngleDoubleLeft, FaAngleDoubleRight } from 'react-icons/fa';
import { TfiCrown } from 'react-icons/tfi';

// ================================================================
// ExpandableSidebar Component
// ================================================================

const ExpandableSidebar = ({ allowExpanding = true }) => {
  // ----------------------------------------------------------------
  // Hooks and Context
  // ----------------------------------------------------------------

  const navigate = useNavigate();
  const location = useLocation(); // Used to determine the active route.
  const { isLoggedIn, logout, user } = useAuth(); // Auth context for user state.
  const { hasFeature, isFreePlan } = useSubscription(); // Subscription context for feature access.

  // ----------------------------------------------------------------
  // State Management
  // ----------------------------------------------------------------

  const [isExpanded, setIsExpanded] = useState(false);
  const [isCoursesExpanded, setIsCoursesExpanded] = useState(true);
  const [courses, setCourses] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);
  const [showGradingLockModal, setShowGradingLockModal] = useState(false);

  // ----------------------------------------------------------------
  // Data Fetching
  // ----------------------------------------------------------------

  /**
   * @description Fetches the list of courses for the current user from the API.
   */
  const fetchCourses = async () => {
    setIsLoadingCourses(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses/get`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setIsLoadingCourses(false);
    }
  };

  // Effect to fetch courses when the sidebar is expanded for the first time.
  useEffect(() => {
    if (isExpanded && courses.length === 0 && !isLoadingCourses && allowExpanding) {
      fetchCourses();
    }
  }, [isExpanded, allowExpanding]);

  // ----------------------------------------------------------------
  // Event Handlers and Helpers
  // ----------------------------------------------------------------

  /**
   * @description Handles the user logout process.
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  /**
   * @description Handles navigation to the grading selection page.
   * Checks if user has premium access to automatic grading feature.
   */
  const handleGradingClick = () => {
    // Check if user has access to automatic grading feature
    if (!hasFeature('automaticGrading')) {
      setShowGradingLockModal(true);
      return;
    }
    
    // If user has access, navigate to grading
    navigate('/grading');
  };

  /**
   * @description Checks if a given path is the currently active route.
   * @param {string} path - The path to check.
   * @returns {boolean} True if the path is active, false otherwise.
   */
  const isActive = (path) => location.pathname === path;

  /**
   * @description Checks if the current route corresponds to a specific course.
   * @param {string} courseId - The ID of the course to check.
   * @returns {boolean} True if the course is active, false otherwise.
   */
  const isCourseActive = (courseId) => location.pathname.includes(`/courses/${courseId}`);

  // ----------------------------------------------------------------
  // Render Logic
  // ----------------------------------------------------------------

  return (
    // The main container uses framer-motion to animate its width.
    <motion.div
      initial={{ width: 60 }}
      animate={{ width: (isExpanded && allowExpanding) ? 280 : 60 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed left-0 top-0 bg-slate-900 border-r border-slate-700 h-screen flex flex-col z-50"
    >
      {/* Logo Section */}
      <div className="p-2 border-b border-slate-700">
        <button
          onClick={() => navigate("/home")}
          className="w-full flex items-center justify-center"
        >
          {/* The logo changes depending on the expanded state. */}
          <img
            src={(isExpanded && allowExpanding) ? darkLogo : croppedLogoDark}
            alt="Logo"
            className={`transition-all duration-300 ${(isExpanded && allowExpanding) ? 'h-8 w-auto' : 'w-8 h-auto'}`}
          />
        </button>
      </div>

      {/* Main Navigation Section */}
      <div className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
        {/* Home and Courses Section */}
        <div className="px-2">
          <button
            onClick={() => {
              if (isExpanded && allowExpanding) {
                // In expanded view, this button toggles the courses list.
                setIsCoursesExpanded(!isCoursesExpanded);
              } else {
                // In collapsed view, it navigates to home.
                navigate('/home');
              }
            }}
            className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors group ${isActive('/home')
                ? 'bg-qpurple text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
          >
            <FiHome size={20} className="flex-shrink-0" />
            <AnimatePresence>
              {(isExpanded && allowExpanding) && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="ml-3 flex items-center justify-between w-full overflow-hidden whitespace-nowrap"
                >
                  <span>Home</span>
                  {isCoursesExpanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                </motion.div>
              )}
            </AnimatePresence>
          </button>

          {/* Collapsible Courses List */}
          <AnimatePresence>
            {(isExpanded && allowExpanding) && isCoursesExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="mt-2 ml-4 space-y-1 overflow-hidden"
              >
                {isLoadingCourses ? (
                  <div className="flex items-center px-3 py-2 text-slate-400">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-400 border-t-transparent mr-2"></div>
                    <span className="text-sm">Loading...</span>
                  </div>
                ) : courses.length > 0 ? (
                  courses.map((course) => (
                    <motion.button
                      key={course._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      onClick={() => navigate(`/courses/${course._id}`)}
                      className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors group ${isCourseActive(course._id)
                          ? 'bg-qpurple/20 text-qpurple border-l-2 border-qpurple'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        }`}
                    >
                      <FiBookOpen size={16} className="flex-shrink-0" />
                      <span className="ml-2 truncate whitespace-nowrap">{course.name}</span>
                    </motion.button>
                  ))
                ) : (
                  <div className="px-3 py-2 text-slate-400 text-sm">No courses yet</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Shared With Me Section */}
        <div className="px-2 mt-2">
          <button
            onClick={() => navigate('/shared')}
            className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors group ${isActive('/shared')
                ? 'bg-qpurple text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
          >
            <FiUsers size={20} className="flex-shrink-0" />
            <AnimatePresence>
              {(isExpanded && allowExpanding) && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="ml-3 overflow-hidden whitespace-nowrap text-sm"
                >
                  <span>Shared With Me</span>
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Grading Section */}
        <div className="px-2 mt-2">
          <button
            onClick={handleGradingClick}
            className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors group relative ${location.pathname.includes('/grading')
                ? 'bg-qpurple text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
          >
            <FiClipboard size={20} className="flex-shrink-0" />
            <AnimatePresence>
              {(isExpanded && allowExpanding) && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="ml-3 overflow-hidden whitespace-nowrap text-sm"
                >
                  <span>Grading</span>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Modern Premium Badge for Free Users */}
            {isFreePlan && (
              <div className="absolute top-0 right-0 z-10">
                <div className="relative group cursor-pointer"
                     onClick={(e) => {
                       e.stopPropagation();
                       setShowGradingLockModal(true);
                     }}>
                  
                  {/* Modern Badge Container */}
                  <div className="relative">
                    {/* Main Badge */}
                    <div className="bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 rounded-full p-1 shadow-lg border border-amber-300/50 backdrop-blur-sm">
                      {/* Glow Effect */}
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-300/30 to-transparent group-hover:from-amber-200/40 transition-all duration-300"></div>
                      
                      {/* Crown Icon */}
                      <div className="relative z-10">
                        <TfiCrown 
                          size={10} 
                          className="text-white drop-shadow-sm group-hover:scale-110 transition-transform duration-200"
                        />
                      </div>
                    </div>
                    
                    {/* Subtle Pulse Ring */}
                    <div className="absolute inset-0 rounded-full bg-amber-400/20 animate-ping opacity-30"></div>
                    
                    {/* Modern Accent Line */}
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-60"></div>
                  </div>
                </div>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Bottom Section: Toggle, Settings & Logout */}
      <div className="border-t border-slate-700 p-2">
        {/* Expand/Collapse Toggle Button */}
        {allowExpanding && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full flex items-center px-3 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors group mb-2"
          >
            {isExpanded ? <FaAngleDoubleLeft size={20} className="flex-shrink-0" /> : <FaAngleDoubleRight size={20} className="flex-shrink-0" />}
            <AnimatePresence>
              {isExpanded && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="ml-3 overflow-hidden whitespace-nowrap text-sm"
                >
                  {isExpanded ? 'Collapse' : 'Expand'}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        )}

        {/* Settings Button */}
        <button
          onClick={() => {
            navigate('/settings');
          }}
          className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors group mb-2 ${isActive('/settings')
              ? 'bg-qpurple text-white'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
        >
          <FiSettings size={20} className="flex-shrink-0" />
          <AnimatePresence>
            {isExpanded && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2, ease: 'easeInOut' }}
                className="ml-3 overflow-hidden whitespace-nowrap text-sm"
              >
                Settings
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* User Profile/Logout Section */}
        {isLoggedIn && (
          <div
            className={`w-full flex items-center px-1.5 py-3 rounded-lg text-slate-300 transition-colors group h-12`}
          >
            <div className="flex-shrink-0">
              <Avatar user={user} size={32} />
            </div>
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  className="flex items-center justify-between w-full ml-3 h-full"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                >
                  <div className="flex-1 overflow-hidden mr-2">
                    <div className="text-sm font-semibold truncate text-white">{user.firstName}</div>
                    <div className="text-xs truncate text-slate-400">{user.lastName}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-red-600 flex-shrink-0"
                  >
                    <FiLogOut size={20} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Grading Center Lock Modal */}
      <LimitModal
        isOpen={showGradingLockModal}
        onClose={() => setShowGradingLockModal(false)}
        title="Grading Center - Premium Feature"
        message="The Grading Center is a premium feature that allows you to automatically grade student submissions. Upgrade to Premium to access this powerful tool."
        featureName="automatic grading"
        usageInfo={null}
        upgradeUrl="/settings"
      />
    </motion.div>
  );
};

export default ExpandableSidebar;
