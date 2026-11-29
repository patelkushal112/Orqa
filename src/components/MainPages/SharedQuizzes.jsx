// src/components/MainPages/SharedQuizzes.jsx

/**
 * @file SharedQuizzes.jsx
 * @description This component displays a list of all quizzes that have been shared with the current user.
 * @highlight This page serves as a centralized view for a user to access all quizzes they are a collaborator on, across different courses.
 *
 * This component features:
 * - A clean, table-like layout to display shared quizzes.
 * - Information for each quiz, including its title, course, owner, and last modified date.
 * - Navigation to the specific quiz page when a quiz is clicked.
 * - Clear loading and error states to enhance user experience.
 * - API integration to fetch all quizzes where the current user is a collaborator.
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import ExpandableSidebar from '../Sidebars/ExpandableSidebar';
import { FiUsers, FiFileText } from 'react-icons/fi';

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

const SharedQuizzes = () => {
  // ----------------------------------------------------------------
  // State Management
  // ----------------------------------------------------------------
  
  const [sharedQuizzes, setSharedQuizzes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();

  // ----------------------------------------------------------------
  // Data Fetching
  // ----------------------------------------------------------------

  /**
   * This effect hook fetches all quizzes shared with the current user
   * from the `/api/shared-quizzes` endpoint when the component mounts.
   */
  useEffect(() => {
    const fetchSharedQuizzes = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/shared-quizzes`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setSharedQuizzes(response.data);
      } catch (error) {
        console.error('Error fetching shared quizzes:', error);
        setError('Failed to load shared quizzes');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSharedQuizzes();
  }, []);

  // ----------------------------------------------------------------
  // Helper Functions
  // ----------------------------------------------------------------

  /**
   * Formats a date string into a more readable format (e.g., "Jun 4, 2025").
   * @param {string} dateString - The ISO date string to format.
   * @returns {string} The formatted date string.
   */
  const formatDate = (dateString) => {
    if (!dateString) return '--';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // ----------------------------------------------------------------
  // Component Render
  // ----------------------------------------------------------------

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white">
      <ExpandableSidebar />

      {/* Main Content */}
      <div className="relative w-full p-8 h-screen bg-white ml-[60px] overflow-y-auto">
        <div className="max-w-7xl mx-auto h-full flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center text-xl text-gray-500 font-light">
              <Link to="/home" className="hover:text-[#9f76ff]">Home</Link>
              <span className="mx-2">/</span>
              <span className="text-gray-900 font-semibold flex items-center">
                <FiUsers className="mr-2 text-qpurple" />
                Shared With Me
              </span>
            </div>
          </div>

          {/* Content Area */}
          {isLoading ? (
            // Loading State
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#9f76ff] border-t-transparent"></div>
              <span className="ml-3 text-gray-600">Loading shared quizzes...</span>
            </div>
          ) : error ? (
            // Error State
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="text-red-500 text-lg mb-2">Error</div>
                <div className="text-gray-600">{error}</div>
                <button 
                  onClick={() => window.location.reload()} 
                  className="mt-4 px-4 py-2 bg-[#9f76ff] text-white rounded-lg hover:bg-[#8b65e6]"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : sharedQuizzes.length === 0 ? (
            // Empty State
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <FiUsers className="mx-auto text-gray-400 text-6xl mb-4" />
                <div className="text-gray-600 text-lg mb-2">No shared quizzes yet</div>
                <div className="text-gray-500">Quizzes shared with you will appear here</div>
              </div>
            </div>
          ) : (
            // Quizzes List
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              {/* Table Header */}
              <div className="flex items-center border-b border-gray-200 px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                <div className="flex-grow pl-10">Title</div>
                <div className="w-48 text-left">Course</div>
                <div className="w-48 text-left">Shared By</div>
                <div className="w-48 text-left">Permissions</div>
                <div className="w-48 text-left">Last Modified</div>
              </div>

              {/* Table Rows */}
              <div className="divide-y divide-gray-200">
                {sharedQuizzes.map((quiz) => (
                  <div 
                    key={quiz._id} 
                    className="group flex items-center px-6 py-4 hover:bg-blue-50 transition-colors cursor-pointer"
                    // Clicking a row navigates to the quiz, passing state for back navigation.
                    onClick={() => navigate(`/courses/${quiz.course._id}/quizzes/${quiz._id}`, { state: { fromShared: true } })}
                  >
                    <div className="flex items-center flex-grow truncate">
                      <FiFileText className="w-6 h-6 text-gray-400 mr-4 flex-shrink-0" />
                      <span className="text-base font-medium text-gray-800 truncate">{quiz.title}</span>
                    </div>
                    <div className="w-48 text-left text-sm text-gray-600 truncate">{quiz.course?.name || 'Unknown'}</div>
                    <div className="w-48 text-left text-sm text-gray-600 truncate">{quiz.owner.firstName} {quiz.owner.lastName}</div>
                    <div className="w-48 text-left text-sm text-gray-600 truncate">Editor</div>
                    <div className="w-48 text-left text-sm text-gray-600 truncate">{formatDate(quiz.updatedAt)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SharedQuizzes;
