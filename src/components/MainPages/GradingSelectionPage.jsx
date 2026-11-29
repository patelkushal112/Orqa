// src/components/MainPages/GradingSelectionPage.jsx

/**
 * @file GradingSelectionPage.jsx
 * @description This component provides a selection interface for users to choose which course and quiz/unit they want to grade.
 * @highlight This page allows users to browse their courses and select the appropriate context for grading submissions.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ExpandableSidebar from '../Sidebars/ExpandableSidebar';
import { FiBookOpen, FiFileText, FiArrowRight, FiLoader } from 'react-icons/fi';

const GradingSelectionPage = () => {
  // ----------------------------------------------------------------
  // State Management
  // ----------------------------------------------------------------

  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // ----------------------------------------------------------------
  // Data Fetching
  // ----------------------------------------------------------------

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchQuizzes(selectedCourse._id);
    } else {
      setQuizzes([]);
    }
  }, [selectedCourse]);

  /**
   * Fetches the list of courses for the current user.
   */
  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/courses/get`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(response.data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetches the list of quizzes for the selected course.
   */
  const fetchQuizzes = async (courseId) => {
    setLoadingQuizzes(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/courses/${courseId}/quizzes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQuizzes(response.data || []);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      setError('Failed to load quizzes');
    } finally {
      setLoadingQuizzes(false);
    }
  };

  /**
   * Handles navigation to the grading page for a specific quiz.
   * Fetches and logs the quiz details before navigating.
   */
  const handleQuizClick = async (quiz) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/courses/${selectedCourse._id}/quizzes/${quiz._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const quizData = response.data;
      
      // Log quiz details to console
      console.log('=== QUIZ DETAILS FOR GRADING ===');
      console.log('Quiz Title:', quizData.title);
      console.log('Quiz Unit:', quizData.unit);
      console.log('Quiz ID:', quizData._id);
      console.log('Course ID:', selectedCourse._id);
      console.log('Number of Questions:', quizData.questions?.length || 0);
      
      if (quizData.questions && quizData.questions.length > 0) {
        console.log('\n=== QUESTIONS AND CHOICES ===');
        quizData.questions.forEach((question, index) => {
          console.log(`\nQuestion ${index + 1}:`);
          console.log('Question Text:', question.question);
          console.log('Question Type:', question.choices?.length > 0 ? 'Multiple Choice' : 'Written Response');
          console.log('Choices:', question.choices || 'No choices (Written Response)');
          console.log('Correct Answer:', question.answer);
          console.log('Answer Index:', question.answerIndex);
          console.log('Steps:', question.steps);
          console.log('Grade Level:', question.grade);
          console.log('Subject:', question.subject);
          console.log('Chapter:', question.chapter);
          if (question.flags && question.flags.length > 0) {
            console.log('Flags:', question.flags);
          }
        });
      }
      
      console.log('\n=== END QUIZ DETAILS ===\n');
      
      // Navigate to the grading page with quizId
      navigate(`/courses/${selectedCourse._id}/grading?quizId=${quiz._id}`);
    } catch (error) {
      console.error('Error fetching quiz details:', error);
      // Still navigate to grading page even if fetching details fails
      navigate(`/courses/${selectedCourse._id}/grading?quizId=${quiz._id}`);
    }
  };

  // ----------------------------------------------------------------
  // Render Logic
  // ----------------------------------------------------------------

  if (loading) {
    return (
      <div className="relative w-full h-screen overflow-hidden bg-white">
        <ExpandableSidebar />
        <div className="ml-[60px] flex items-center justify-center h-screen">
          <div className="text-center">
            <FiLoader className="animate-spin w-8 h-8 mx-auto mb-4 text-gray-500" />
            <p className="text-gray-600">Loading courses...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white">
      <ExpandableSidebar />
      
      {/* Main Content */}
      <div className="ml-[60px] flex h-screen">
        <div className="w-full bg-gray-50 flex flex-col">
          <div className="flex-1 overflow-y-auto">
            <div className="p-8 max-w-4xl mx-auto">
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Grading Center</h1>
                <p className="text-gray-600">Select a course to start grading submissions</p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                  {error}
                </div>
              )}

              {/* Course Selection */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Course</h2>
                
                {courses.length === 0 ? (
                  <div className="text-center py-8">
                    <FiBookOpen className="w-12 h-12 mx-auto text-[#9f76ff] mb-4" />
                    <p className="text-gray-600 mb-4">No courses available</p>
                    <button
                      onClick={() => navigate('/home')}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Create a Course
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {courses.map((course) => (
                      <button
                        key={course._id}
                        onClick={() => setSelectedCourse(course)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedCourse?._id === course._id
                            ? 'border-[#9f76ff] bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center">
                          <FiBookOpen className={`w-6 h-6 mr-3 ${
                            selectedCourse?._id === course._id ? 'text-[#9f76ff]' : 'text-gray-500'
                          }`} />
                          <div className="text-left">
                            <h3 className="font-medium text-gray-900">{course.name}</h3>
                            <p className="text-sm text-gray-500">
                              {course.quizzes?.length || 0} quizzes
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Course Details and Quiz List */}
              {selectedCourse && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">
                      {selectedCourse.name}
                    </h2>
                    <p className="text-gray-600 text-sm">Click on a quiz to start grading</p>
                  </div>

                  {/* Quiz List */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Available Quizzes</h3>
                    {loadingQuizzes ? (
                      <div className="flex items-center justify-center py-4">
                        <FiLoader className="animate-spin w-5 h-5 mr-2 text-gray-500" />
                        <span className="text-gray-600">Loading quizzes...</span>
                      </div>
                    ) : quizzes.length === 0 ? (
                      <div className="text-center py-6">
                        <FiFileText className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-gray-600">No quizzes in this course yet</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {quizzes.map((quiz) => (
                          <button
                            key={quiz._id}
                            onClick={() => handleQuizClick(quiz)}
                            className="w-full flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
                          >
                            <FiFileText className="w-5 h-5 text-gray-500 mr-3 flex-shrink-0" />
                            <div className="flex-1">
                              <span className="text-gray-900 font-medium">{quiz.title}</span>
                              <div className="text-sm text-gray-500 mt-1">
                                Click to grade this quiz
                              </div>
                            </div>
                            <FiArrowRight className="w-4 h-4 text-gray-400" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GradingSelectionPage;
