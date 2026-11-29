// src/components/MainPages/Home.jsx

/**
 * @file Home.jsx
 * @description Renders the main dashboard/home page for the application.
 * @highlight This component serves as the central dashboard for users to view, search, and manage their courses.
 *
 * This component features:
 * - A responsive layout with a sidebar for navigation.
 * - A list of all user courses, which can be displayed in either a card view or a list view.
 * - Functionality to search and filter courses by name.
 * - A modal for adding new courses, with options for preset courses or creating a custom one.
 * - A confirmation modal for deleting courses to prevent accidental data loss.
 * - Randomly assigned background patterns to course cards for visual appeal.
 * - State management for handling UI states like modals and view toggles.
 * - API integration to fetch, create, and delete courses.
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import ExpandableSidebar from '../Sidebars/ExpandableSidebar';
import { FiPlus, FiSearch, FiTrash2, FiX, FiGrid, FiList, FiUsers, FiBook } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { useAuth, useSubscription } from '../../context/AuthContext';
import { ConfirmModal, InputModal } from '../Utilities/Modal';
import LimitModal from '../Utilities/LimitModal';
import { darkOrca } from '../../assets';

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

const Home = () => {
  // ----------------------------------------------------------------
  // State Management
  // ----------------------------------------------------------------

  // UI State
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [deletingCourseId, setDeletingCourseId] = useState(null);
  const [isCardView, setIsCardView] = useState(true);
  const [loading, setLoading] = useState(true);
  const [showLimitModal, setShowLimitModal] = useState(false);

  // Data State
  const [courses, setCourses] = useState([]);
  const [newCourseName, setNewCourseName] = useState('');

  // ----------------------------------------------------------------
  // Data and Configuration
  // ----------------------------------------------------------------

  // A memoized array of background pattern classes for course cards.
  const backgroundPatterns = useMemo(() => [
    'bg-pattern-1', 'bg-pattern-2', 'bg-pattern-3', 'bg-pattern-4', 'bg-pattern-5',
    'bg-pattern-6', 'bg-pattern-7', 'bg-pattern-8', 'bg-pattern-9', 'bg-pattern-10'
  ], []);

  /**
   * Returns a random background pattern class from the predefined list.
   * @returns {string} A random CSS class for the background pattern.
   */
  const getRandomPattern = () => {
    const randomIndex = Math.floor(Math.random() * backgroundPatterns.length);
    const selectedPattern = backgroundPatterns[randomIndex];
    console.log(`Fallback: Selected background pattern: ${selectedPattern} (index: ${randomIndex})`);
    return selectedPattern;
  };

  // ----------------------------------------------------------------
  // Data Fetching and Management
  // ----------------------------------------------------------------

  /**
   * Fetches the user's courses from the API when the component mounts.
   * Assigns a random background pattern to each course for visual variety.
   */
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses/get`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        const coursesWithPatterns = data.map(course => ({
          ...course,
          randomPattern: course.pattern || getRandomPattern()
        }));
        setCourses(coursesWithPatterns);
      } catch (error) {
        console.error('Error fetching courses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []); // Empty dependency array ensures this runs only once on mount.

  /**
   * Handles the "Add Course" button click - checks limits before showing modal
   */
  const handleAddCourseClick = () => {
    // Check if user can create more courses
    if (!canUseFeature('coursesCreated')) {
      setShowLimitModal(true);
      return;
    }
    
    // If within limits, show the add course modal
    setShowAddCourseModal(true);
  };

  /**
   * Handles the creation of a new course by sending a POST request to the API.
   * @param {string} courseName - The name of the course to create.
   */
  const handleAddCourse = async (courseName) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: courseName })
      });
      const newCourse = await response.json();
      setCourses(prevCourses => [...prevCourses, { ...newCourse, randomPattern: newCourse.pattern }]);
      setShowAddCourseModal(false);
      setNewCourseName('');
      
      // Refresh subscription data to update usage counters
      await refreshSubscription();
    } catch (error) {
      console.error('Error adding course:', error);
    }
  };

  /**
   * Handles the deletion of a course after user confirmation.
   */
  const handleConfirmDelete = async () => {
    if (!deletingCourseId) return;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/courses/${deletingCourseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Updates the local state with the new list of courses from the backend.
      const updatedCourses = response.data.map(course => ({
        ...course,
        randomPattern: course.pattern || getRandomPattern()
      }));
      setCourses(updatedCourses);
      
      // Refresh subscription data to update usage counters
      await refreshSubscription();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Unable to delete course. Please try again.');
    } finally {
      setDeletingCourseId(null);
    }
  };

  const { user } = useAuth();
  const { refreshSubscription, canUseFeature, getUsageInfo } = useSubscription();

  // ----------------------------------------------------------------
  // Component Render
  // ----------------------------------------------------------------

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <ExpandableSidebar />

             {/* Modern Add Course Modal */}
       <InputModal
         isOpen={showAddCourseModal}
         onClose={() => { setShowAddCourseModal(false); setNewCourseName(''); }}
         onSubmit={() => handleAddCourse(newCourseName)}
         title="Add Course"
         description="Create a new course:"
         placeholder="Enter course name..."
         value={newCourseName}
         onChange={(e) => setNewCourseName(e.target.value)}
         submitText="Create Course"
         cancelText="Cancel"
         isLoading={false}
         icon={<FiBook className="w-5 h-5 text-white" />}
       />

       {/* Modern Delete Confirmation Modal */}
       <ConfirmModal
         isOpen={!!deletingCourseId}
         onClose={() => setDeletingCourseId(null)}
         onConfirm={handleConfirmDelete}
         title="Delete Course"
         message="This course and all its contents will be permanently deleted. Are you sure?"
         confirmText="Delete Course"
         cancelText="Cancel"
         variant="danger"
         isLoading={false}
         icon={<FiTrash2 className="w-5 h-5 text-white" />}
       />

       {/* Course Creation Limit Modal */}
       <LimitModal
         isOpen={showLimitModal}
         onClose={() => setShowLimitModal(false)}
         title="Course Limit Reached"
         message="You've reached your monthly limit for creating courses. Upgrade your plan to create more courses or wait for your usage to reset."
         featureName="courses"
         usageInfo={getUsageInfo('coursesCreated')}
         upgradeUrl="/settings"
       />

      {/* Main Content Area */}
      <div className="relative w-[calc(100%-30px)] h-screen flex flex-col ml-[50px]">
        {/* Header Bar */}
        <header className="border-b border-gray-200 px-8 py-4 z-10">
          <div className="flex justify-between items-center">
            {/* Left Side: Logo and Title */}
            <div className="flex items-center gap-3">
              {/* <img src={darkOrca} alt="Orca Logo" className="h-8" /> */}
              <h1 className="text-2xl font-bold text-slate-800">Home</h1>
            </div>

            {/* Center: Search Bar */}
            <div className="relative w-96">
              <FiSearch className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search courses..." 
                className="w-full bg-white border border-gray-200 rounded-lg pl-11 pr-4 py-2 text-slate-800 outline-none focus:ring-2 focus:ring-purple-400 transition-all duration-300" 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
              />
            </div>

            {/* Right Side: Actions */}
            <div className="flex gap-3">
              <button onClick={() => setIsCardView(!isCardView)} className="bg-white border border-gray-200 text-gray-600 p-2.5 rounded-lg hover:bg-gray-100 transition-colors" title={isCardView ? "Switch to list view" : "Switch to card view"}>
                {isCardView ? <FiList size={20} /> : <FiGrid size={20} />}
              </button>
               <button onClick={handleAddCourseClick} className="bg-[#9f76ff] text-white px-4 py-2.5 rounded-lg flex items-center hover:bg-[#8b65e6] transition-colors">
                 <FiPlus className="mr-2" /> Add Course
               </button>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="p-8 flex-grow overflow-y-auto">
          {/* Course Grid/List View */}
          {loading ? (
            <div className="text-center py-16">
              <p className="text-slate-500">Loading courses...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="text-center py-16 border-2 border-dashed border-gray-300 rounded-2xl">
              <FiBook className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-xl font-semibold text-slate-800">No Courses Yet</h3>
              <p className="mt-2 text-slate-500">Get started by creating your first course.</p>
              <button 
                onClick={() => setShowAddCourseModal(true)} 
                className="mt-6 bg-[#9f76ff] text-white px-5 py-2.5 rounded-lg flex items-center mx-auto hover:bg-[#8b65e6] transition-all duration-300"
              >
                <FiPlus className="mr-2" /> Create Course
              </button>
            </div>
          ) : isCardView ? (
            // Card View
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {courses.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())).map((course, index) => (
                <motion.div
                  key={course._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Link to={`/courses/${course._id}`} className="block group h-full">
                    <div className="relative rounded-2xl shadow-sm border border-gray-200 h-full flex flex-col transition-all duration-300 hover:shadow-lg hover:border-purple-300">
                      <div className={`h-24 rounded-t-2xl ${course.randomPattern}`}></div>
                      <div className="p-5 flex-grow flex flex-col">
                        <h3 className="text-slate-800 text-lg font-bold font-helvetica mb-2 flex-grow">{course.name}</h3>
                        <div className="flex justify-between items-center text-sm text-slate-500 mt-4">
                          <div className="flex items-center">
                            <FiBook className="mr-2" />
                            <span>{course.quizzes?.length || 0} Quizzes</span>
                          </div>
                          <button 
                            onClick={(e) => { e.preventDefault(); setDeletingCourseId(course._id); }} 
                            className="text-slate-500 hover:text-red-500 transition-colors duration-300"
                          >
                            <FiTrash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            // List View
            <div className="space-y-3">
              {courses.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())).map((course, index) => (
                <motion.div
                  key={course._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Link to={`/courses/${course._id}`} className="block">
                    <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all duration-300">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-lg ${course.randomPattern}`}></div>
                        <div>
                          <h3 className="text-slate-800 text-lg font-bold font-helvetica">{course.name}</h3>
                          <div className="flex items-center text-sm text-slate-500 mt-1">
                            <span className="flex items-center mr-4"><FiBook className="mr-1.5" />{course.quizzes?.length || 0} Quizzes</span>
                          </div>
                        </div>
                      </div>
                      <button onClick={(e) => { e.preventDefault(); setDeletingCourseId(course._id); }} className="text-red-500 hover:text-red-700 p-2 opacity-75 hover:opacity-100">
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Home;
