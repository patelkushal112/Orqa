// src/components/MainPages/Course.jsx

/**
 * @file Course.jsx
 * @description This component renders the main course page, which serves as a central hub for managing course-related content.
 * @highlight This is a complex component that handles the display, creation, and management of course units, quizzes, and curriculum files.
 *
 * This component features:
 * - A two-column layout displaying quizzes and units on the left and curriculum/file management on the right.
 * - A file explorer-style view for navigating between units and quizzes.
 * - Functionality to add new units, create quizzes, and upload/download/delete curriculum files.
 * - A confirmation modal for deleting quizzes to prevent accidental data loss.
 * - A right-click context menu for changing the color of unit folders.
 * - A permissions modal for sharing quizzes with collaborators.
 * - State management for various UI states, including loading, errors, and modal visibility.
 * - Data fetching from the backend to get course details, quizzes, and files.
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth, useSubscription } from '../../context/AuthContext';
import ExpandableSidebar from '../Sidebars/ExpandableSidebar';
import { ConfirmModal, InputModal } from '../Utilities/Modal';
import LimitModal from '../Utilities/LimitModal';
import {
  FiPlus, FiFileText, FiBookOpen, FiTrash2, FiLogOut, FiX, FiUpload, FiDownload,
  FiClipboard, FiFolder, FiMoreHorizontal, FiUsers, FiUser, FiCopy
} from 'react-icons/fi';
import { MdEdit } from 'react-icons/md';
import { CiShare1 } from "react-icons/ci";
import Avatar from '../Utilities/Avatar';

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

const Course = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { getUsageInfo, refreshSubscription } = useSubscription();
  
  // Get curriculum usage info for the limit modal
  const curriculumUsage = getUsageInfo('curriculumUploadsThisMonth'); 

  // ----------------------------------------------------------------
  // State Management
  // ----------------------------------------------------------------

  // UI State
  const [currentUnit, setCurrentUnit] = useState(null);
  const [deletingQuizId, setDeletingQuizId] = useState(null);
  const [deletingUnitName, setDeletingUnitName] = useState(null);
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [newUnitName, setNewUnitName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [showCurriculumLimitModal, setShowCurriculumLimitModal] = useState(false);
  const [openMenuQuizId, setOpenMenuQuizId] = useState(null);
  const [openMenuUnitName, setOpenMenuUnitName] = useState(null);
  const [copyingQuizId, setCopyingQuizId] = useState(null);
  const [downloadingPdfQuizId, setDownloadingPdfQuizId] = useState(null);
  
  // Data State
  const [quizzes, setQuizzes] = useState([]);
  const [courseName, setCourseName] = useState('');
  const [courseData, setCourseData] = useState(null);
  const [curriculumFiles, setCurriculumFiles] = useState([]);
  
  // File Input Refs
  const fileInputRef = useRef(null);
  
  // Context Menu State
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, unitName: null });
  const [unitColors, setUnitColors] = useState({});
  
  // Permissions Modal State
  const [permissionsModalQuiz, setPermissionsModalQuiz] = useState(null);
  const [addEmail, setAddEmail] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [permissionsModalLoading, setPermissionsModalLoading] = useState(false);
  const [removeLoading, setRemoveLoading] = useState(null);
  const [modalDataFetched, setModalDataFetched] = useState(false);
  const [showCollaboratorLimitModal, setShowCollaboratorLimitModal] = useState(false);

  const { user } = useAuth();
  
  // ----------------------------------------------------------------
  // Data Fetching
  // ----------------------------------------------------------------

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [courseRes, quizzesRes, curriculumRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/quizzes`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/curriculum`, { headers: { Authorization: `Bearer ${token}` } })
        ]);
        
        setCourseData(courseRes.data);
        setCourseName(courseRes.data.name);
        setQuizzes(quizzesRes.data);
        setCurriculumFiles(curriculumRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, [id]);

  // Handle URL parameter to return to the correct unit folder
  useEffect(() => {
    const unitParam = searchParams.get('unit');
    if (unitParam && courseData) {
      // Small delay to ensure the component is fully rendered
      setTimeout(() => {
        setCurrentUnit(decodeURIComponent(unitParam));
        // Remove the unit parameter from URL to clean it up
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.delete('unit');
        const newUrl = newSearchParams.toString() 
          ? `${location.pathname}?${newSearchParams.toString()}` 
          : location.pathname;
        navigate(newUrl, { replace: true });
      }, 10);
    }
  }, [searchParams, courseData, navigate, location.pathname]);
  
  // ----------------------------------------------------------------
  // File Management (Curriculum)
  // ----------------------------------------------------------------

  /**
   * Handles the selection of a curriculum file for upload.
   * Validates file type and size before sending it to the server.
   * @param {Event} event - The file input change event.
   */
  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Clear any previous errors and modals
    setUploadError(null);
    setShowCurriculumLimitModal(false);

    if (file.type !== 'application/pdf') {
      setUploadError('Only PDF files are allowed');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size cannot exceed 10MB');
      return;
    }

    try {
      setIsUploading(true);
      setUploadError(null);
      const formData = new FormData();
      formData.append('file', file);
      const token = localStorage.getItem('token');
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/curriculum`, formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      setCurriculumFiles(prev => [response.data, ...prev]);
      event.target.value = '';
      
      // Refresh subscription data to update usage counters
      if (refreshSubscription) {
        await refreshSubscription();
      }
    } catch (error) {
      console.error('Upload error:', error);
      
      // Clear the file input so user can try again
      event.target.value = '';
      
      // Check if it's a usage limit error
      if (error.response?.status === 429 && error.response?.data?.code === 'USAGE_LIMIT_EXCEEDED') {
        setShowCurriculumLimitModal(true);
      } else {
        setUploadError(error.response?.data?.error || 'Error uploading file');
      }
    } finally {
      setIsUploading(false);
    }
  };

  /**
   * Handles the download of a curriculum file.
   * @param {string} fileId - The ID of the file to download.
   * @param {string} filename - The name to save the file as.
   */
  const handleDownload = async (fileId, filename) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/curriculum/${fileId}`, {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  /**
   * Handles the deletion of a curriculum file.
   * @param {string} fileId - The ID of the file to delete.
   */
  const handleDeleteFile = async (fileId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/curriculum/${fileId}`, {
          headers: { Authorization: `Bearer ${token}` }
      });
      setCurriculumFiles(response.data);
      
      // Refresh subscription data to update usage counters
      if (refreshSubscription) {
        await refreshSubscription();
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  // ----------------------------------------------------------------
  // Unit and Quiz Management
  // ----------------------------------------------------------------

  /**
   * Groups quizzes by their assigned unit.
   * Quizzes without a unit are grouped under "Other".
   * @returns {Object} An object where keys are unit names and values are arrays of quizzes.
   */
  const groupQuizzesByUnit = () => {
    const units = courseData?.units?.length ? [...courseData.units] : [];
    const unitGroups = [...units, 'Other'].reduce((acc, unit) => {
      acc[unit] = quizzes.filter(quiz => {
        const quizUnit = quiz.unit?.trim() || 'Other';
        return quizUnit === unit;
      });
      return acc;
    }, {});
    return unitGroups;
  };
  
  /**
   * Handles the creation of a new unit.
   */
  const handleAddUnit = async () => {
    try {
      const token = localStorage.getItem('token');
      const currentUnits = courseData.units || [];
      const updatedUnits = [...currentUnits, newUnitName];
      const response = await axios.put(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}`, { units: updatedUnits }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourseData(response.data);
      setShowAddUnitModal(false);
      setNewUnitName('');
    } catch (error) {
      console.error('Error adding unit:', error);
    }
  };

  /**
   * Handles the deletion of a unit and all quizzes within it.
   * @param {string} unitName - The name of the unit to delete.
   */
  const handleDeleteUnit = async (unitName) => {
    try {
      const token = localStorage.getItem('token');
      const currentUnits = courseData.units || [];
      const updatedUnits = currentUnits.filter(u => u !== unitName);
      
      // First, update the course to remove the unit
      const response = await axios.put(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}`, { units: updatedUnits }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setCourseData(response.data);

      // Then, delete all quizzes associated with this unit
      const quizzesInUnit = quizzes.filter(quiz => (quiz.unit?.trim() || 'Other') === unitName);
      for (const quiz of quizzesInUnit) {
        await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/quizzes/${quiz._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      // Update the local state
      setQuizzes(prev => prev.filter(quiz => (quiz.unit?.trim() || 'Other') !== unitName));
      setDeletingUnitName(null);
      setCurrentUnit(null); // Go back to the main course view
    } catch (error) {
      console.error('Error deleting unit:', error);
      setDeletingUnitName(null);
    }
  };

  /**
   * Handles the deletion of a quiz.
   */
  const handleDeleteQuiz = async () => {
      try {
        const token = localStorage.getItem('token');
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/quizzes/${deletingQuizId}`, {
                    headers: { Authorization: `Bearer ${token}` }
      });
      setQuizzes(prev => prev.filter(quiz => quiz._id !== deletingQuizId));
      setDeletingQuizId(null);
    } catch (error) {
      console.error('Delete quiz error:', error);
      setDeletingQuizId(null);
    }
  };

  /**
   * Handles copying a quiz.
   */
  const handleCopyQuiz = async (quizId) => {
    try {
      setCopyingQuizId(quizId);
      const token = localStorage.getItem('token');
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/quizzes/${quizId}/copy`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Add the new quiz to the list with proper role
      const newQuiz = { ...response.data, userRole: 'owner' };
      setQuizzes(prev => [newQuiz, ...prev]);
      setOpenMenuQuizId(null);
    } catch (error) {
      console.error('Copy quiz error:', error);
      alert('Unable to copy quiz. Please try again.');
    } finally {
      setCopyingQuizId(null);
    }
  };

  /**
   * Handles downloading a PDF for a quiz.
   */
  const handleDownloadQuizPdf = async (quiz) => {
    try {
      setDownloadingPdfQuizId(quiz._id);
      
      // First fetch the quiz data with questions
      const token = localStorage.getItem('token');
      const quizResponse = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/quizzes/${quiz._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const quizData = quizResponse.data;
      
      // Extract graph images from questions using the same regex as Quiz component
      const GRAPH_IMAGE_REGEX = /\[\[GRAPH:(data:image\/(?:png|jpeg|jpg|gif);base64,.*?)]]/g;
      const base64Images = {};
      quizData.questions.forEach(question => {
        const textAndChoices = [question.question, ...(question.choices || [])];
        textAndChoices.forEach(text => {
          let match;
          while ((match = GRAPH_IMAGE_REGEX.exec(text)) !== null) {
            base64Images[match[1]] = null;
          }
        });
      });
      GRAPH_IMAGE_REGEX.lastIndex = 0;
      
      // Generate PDF using the existing PDF generation endpoint
      // Create spacings object with question IDs as keys
      const spacings = {};
      quizData.questions.forEach((question, index) => {
        spacings[question._id || index] = { lines: 1 }; // Default spacing
      });
      
      const requestBody = {
        title: quizData.title,
        questions: quizData.questions,
        spacings: spacings,
        base64Images: Object.keys(base64Images) // Include extracted graph images
      };
      
      console.log('PDF Request Body:', JSON.stringify(requestBody, null, 2));
      console.log('Quiz Data:', JSON.stringify(quizData, null, 2));
      
      const pdfResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL}/generate-pdf`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(requestBody),
      });

      if (!pdfResponse.ok) {
        const errorData = await pdfResponse.json();
        console.error('PDF Generation Error Response:', errorData);
        console.error('PDF Response Status:', pdfResponse.status);
        throw new Error(`PDF generation failed: ${errorData.message || 'Please try again in a moment.'}`);
      }

      // Download the PDF
      const pdfBlob = await pdfResponse.blob();
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${quizData.title}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      
      setOpenMenuQuizId(null);
    } catch (error) {
      console.error('Download PDF error:', error);
      alert('Unable to download PDF. Please try again.');
    } finally {
      setDownloadingPdfQuizId(null);
    }
  };
  
  // ----------------------------------------------------------------
  // Permissions and Sharing
  // ----------------------------------------------------------------

  /**
   * Opens the permissions modal and fetches the latest quiz data, including collaborators.
   * @param {Object} quiz - The quiz to manage permissions for.
   */
  const handleOpenPermissionsModal = async (quiz) => {
    setPermissionsModalLoading(true);
    setPermissionsModalQuiz(null);
    setModalDataFetched(false);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}/quizzes/${quiz._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPermissionsModalQuiz(res.data);
      setModalDataFetched(true);
    } catch (err) {
      console.error('Error fetching quiz data:', err);
      setPermissionsModalQuiz(quiz); // Fallback to local data
      setModalDataFetched(true);
    } finally {
      setPermissionsModalLoading(false);
    }
  };

  /**
   * Removes a collaborator from a quiz.
   * @param {string} collaboratorId - The ID of the collaborator to remove.
   */
  const handleRemoveCollaborator = async (collaboratorId) => {
    setRemoveLoading(collaboratorId);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/courses/${permissionsModalQuiz.course}/quizzes/${permissionsModalQuiz._id}/collaborators/${collaboratorId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPermissionsModalQuiz(res.data);
    } catch (err) {
      console.error('Failed to remove collaborator:', err);
    } finally {
      setRemoveLoading(null);
    }
  };

  // ----------------------------------------------------------------
  // UI and Context Menu
  // ----------------------------------------------------------------
  
  // Color configuration for unit folders
  const colorConfig = {
    blue: { text: 'text-blue-500', bg: 'bg-blue-500' },
    green: { text: 'text-green-500', bg: 'bg-green-500' },
    yellow: { text: 'text-yellow-500', bg: 'bg-yellow-500' },
    red: { text: 'text-red-500', bg: 'bg-red-500' },
    pink: { text: 'text-pink-500', bg: 'bg-pink-500' },
  };

  /**
   * Gets the Tailwind CSS class for a given unit's color.
   * @param {string} unitName - The name of the unit.
   * @returns {string} The CSS class for the unit's color.
   */
  const getUnitColorClass = (unitName) => {
    const color = unitColors[unitName] || 'blue';
    return colorConfig[color]?.text || 'text-blue-500';
  };

  /**
   * Handles the right-click event on a unit folder to show the color picker context menu.
   */
  const handleContextMenu = (event, unitName) => {
    event.preventDefault();
    setContextMenu({ visible: true, x: event.pageX, y: event.pageY, unitName: unitName });
  };

  /**
   * Closes the context menu.
   */
  const closeContextMenu = () => {
    setContextMenu({ ...contextMenu, visible: false });
  };

  /**
   * Handles changing the color of a unit and saving it to local storage.
   */
  const handleColorChange = (unitName, color) => {
    const newColors = { ...unitColors, [unitName]: color };
    setUnitColors(newColors);
    localStorage.setItem(`course-${id}-colors`, JSON.stringify(newColors));
    closeContextMenu();
  };
  
  // Load saved unit colors from local storage on mount
  useEffect(() => {
    const savedColors = localStorage.getItem(`course-${id}-colors`);
    if (savedColors) setUnitColors(JSON.parse(savedColors));
  }, [id]);

  // Add/remove click listener to close context menu when clicking outside
  useEffect(() => {
    if (contextMenu.visible) {
      document.addEventListener('click', closeContextMenu);
      return () => document.removeEventListener('click', closeContextMenu);
    }
  }, [contextMenu.visible]);

  // Add/remove click listener to close unit menu when clicking outside
  useEffect(() => {
    const closeUnitMenu = () => {
      setOpenMenuUnitName(null);
    };

    if (openMenuUnitName) {
      document.addEventListener('click', closeUnitMenu);
      return () => {
        document.removeEventListener('click', closeUnitMenu);
      };
    }
  }, [openMenuUnitName]);

  // Add/remove click listener to close quiz menu when clicking outside
  useEffect(() => {
    const closeQuizMenu = () => {
      setOpenMenuQuizId(null);
    };

    if (openMenuQuizId) {
      document.addEventListener('click', closeQuizMenu);
      return () => {
        document.removeEventListener('click', closeQuizMenu);
      };
    }
  }, [openMenuQuizId]);

  // ----------------------------------------------------------------
  // Helper Functions
  // ----------------------------------------------------------------

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getLatestQuizDateForUnit = (unitQuizzes) => {
    if (!unitQuizzes || unitQuizzes.length === 0) return null;
    return unitQuizzes.reduce((latest, current) => new Date(current.updatedAt) > new Date(latest.updatedAt) ? current : latest).updatedAt;
  };
  
  // ----------------------------------------------------------------
  // Component Render
  // ----------------------------------------------------------------

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white">
        <ExpandableSidebar />

             {/* Modern Modals */}
       <ConfirmModal
         isOpen={!!deletingQuizId}
         onClose={() => setDeletingQuizId(null)}
         onConfirm={handleDeleteQuiz}
         title="Delete Quiz"
         message="This quiz will be permanently deleted. Are you sure?"
         confirmText="Delete Quiz"
         cancelText="Cancel"
         variant="danger"
         isLoading={false}
         icon={<FiFileText className="w-5 h-5 text-white" />}
       />

       <ConfirmModal
         isOpen={!!deletingUnitName}
         onClose={() => setDeletingUnitName(null)}
         onConfirm={() => handleDeleteUnit(deletingUnitName)}
         title="Delete Unit"
         message={`This will permanently delete the unit "${deletingUnitName}" and all quizzes within it. Are you sure?`}
         confirmText="Delete Unit"
         cancelText="Cancel"
         variant="danger"
         isLoading={false}
         icon={<FiTrash2 className="w-5 h-5 text-white" />}
       />

       <InputModal
         isOpen={showAddUnitModal}
         onClose={() => { setShowAddUnitModal(false); setNewUnitName(''); }}
         onSubmit={handleAddUnit}
         title="Add Unit"
         placeholder="Enter unit name..."
         value={newUnitName}
         onChange={(e) => setNewUnitName(e.target.value)}
         submitText="Add Unit"
         cancelText="Cancel"
         isLoading={false}
         icon={<FiFolder className="w-5 h-5 text-white" />}
       />

       <LimitModal
         isOpen={showCollaboratorLimitModal}
         onClose={() => setShowCollaboratorLimitModal(false)}
         title="Collaborator Limit Reached"
         message="You've reached your limit for adding collaborators to this quiz. Upgrade your plan to add more collaborators or remove existing ones to make room."
         featureName="collaborators"
         usageInfo={{
           current: permissionsModalQuiz?.collaborators?.length || 0,
           limit: getUsageInfo('maxCollaboratorsPerQuiz')?.limit || 1,
           remaining: Math.max(0, (getUsageInfo('maxCollaboratorsPerQuiz')?.limit || 1) - (permissionsModalQuiz?.collaborators?.length || 0)),
           percentage: Math.min(100, ((permissionsModalQuiz?.collaborators?.length || 0) / (getUsageInfo('maxCollaboratorsPerQuiz')?.limit || 1)) * 100),
           isUnlimited: getUsageInfo('maxCollaboratorsPerQuiz')?.isUnlimited || false
         }}
         upgradeUrl="/settings"
       />

      {permissionsModalQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Modern backdrop with blur effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60 backdrop-blur-sm animate-fade-in" 
               onClick={() => { setPermissionsModalQuiz(null); setModalDataFetched(false); }} />
          
          {/* Modern modal container */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 ease-out animate-scale-in border border-white/20 overflow-hidden">
            {/* Subtle gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
            
            {/* Enhanced header */}
            <div className="relative px-6 py-5 bg-gradient-to-r from-[#9f76ff]/5 via-[#9f76ff]/3 to-transparent border-b border-gray-100/80">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] flex items-center justify-center shadow-lg">
                    <FiUsers className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 tracking-tight">Share Quiz</h2>
                    <p className="text-sm text-gray-500 mt-0.5">"{permissionsModalQuiz.title}"</p>
                  </div>
                </div>
                <button 
                  className="p-2.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100/80 transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2 group"
                  onClick={() => { setPermissionsModalQuiz(null); setModalDataFetched(false); }}
                >
                  <FiX size={20} className="transition-transform duration-200 group-hover:scale-110" />
                </button>
              </div>
            </div>
            {permissionsModalLoading || !modalDataFetched ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <div className="w-8 h-8 border-2 border-[#9f76ff]/30 border-t-[#9f76ff] rounded-full animate-spin mb-3"></div>
                  <p className="text-sm">Loading permissions...</p>
                </div>
            ) : (
                <>
                {user && permissionsModalQuiz.userRole === 'owner' && (
                    <div className="relative p-6 border-b border-gray-100/60">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <FiPlus className="w-4 h-4" />
                          Add Collaborators
                        </h3>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 relative">
                            <input 
                              type="email" 
                              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff] outline-none transition-all duration-200 bg-gray-50/50 focus:bg-white text-gray-900 placeholder-gray-400" 
                              placeholder="Enter email address..." 
                              value={addEmail} 
                              onChange={e => setAddEmail(e.target.value)} 
                              onKeyDown={e => {
                                if (e.key === 'Enter' && !addLoading && addEmail.trim()) {
                                  // Check collaborator limit before adding
                                  const currentCollaborators = permissionsModalQuiz.collaborators?.length || 0;
                                  const usageInfo = getUsageInfo('maxCollaboratorsPerQuiz');
                                  
                                  if (usageInfo && !usageInfo.isUnlimited && currentCollaborators >= usageInfo.limit) {
                                    setShowCollaboratorLimitModal(true);
                                    setAddEmail(''); // Clear input when limit is reached
                                    return;
                                  }
                                  
                                  setAddLoading(true);
                                  setAddError('');
                                  const addCollaborator = async () => {
                                    try {
                                      const token = localStorage.getItem('token');
                                      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/courses/${permissionsModalQuiz.course}/quizzes/${permissionsModalQuiz._id}/collaborators`, { email: addEmail }, { headers: { Authorization: `Bearer ${token}` } });
                                      setPermissionsModalQuiz(res.data);
                                      setAddEmail('');
                                    } catch (err) {
                                      // Check if it's a collaborator limit error
                                      if (err.response?.data?.code === 'COLLABORATOR_LIMIT_REACHED') {
                                        setShowCollaboratorLimitModal(true);
                                      } else {
                                        setAddError(err.response?.data?.error || 'Failed to add collaborator');
                                      }
                                      setAddEmail(''); // Clear input on any error
                                    } finally {
                                      setAddLoading(false);
                                    }
                                  };
                                  addCollaborator();
                                }
                              }}
                              disabled={addLoading} 
                            />
                          </div>
                          <button 
                            className="px-6 py-3 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] hover:from-[#8b65e6] hover:to-[#7f5bd1] text-white font-medium rounded-xl transition-all duration-200 ease-out transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg hover:shadow-xl" 
                            disabled={!addEmail || addLoading} 
                            onClick={async () => {
                                // Check collaborator limit before adding
                                const currentCollaborators = permissionsModalQuiz.collaborators?.length || 0;
                                const usageInfo = getUsageInfo('maxCollaboratorsPerQuiz');
                                
                                if (usageInfo && !usageInfo.isUnlimited && currentCollaborators >= usageInfo.limit) {
                                    setShowCollaboratorLimitModal(true);
                                    setAddEmail(''); // Clear input when limit is reached
                                    return;
                                }
                                
                                setAddLoading(true);
                                setAddError('');
                                try {
                                const token = localStorage.getItem('token');
                          const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/courses/${permissionsModalQuiz.course}/quizzes/${permissionsModalQuiz._id}/collaborators`, { email: addEmail }, { headers: { Authorization: `Bearer ${token}` } });
                                setPermissionsModalQuiz(res.data);
                                setAddEmail('');
                                } catch (err) {
                                // Check if it's a collaborator limit error
                                if (err.response?.data?.code === 'COLLABORATOR_LIMIT_REACHED') {
                                    setShowCollaboratorLimitModal(true);
                                } else {
                                    setAddError(err.response?.data?.error || 'Failed to add collaborator');
                                }
                                setAddEmail(''); // Clear input on any error
                                } finally {
                                setAddLoading(false);
                                }
                            }}
                          >
                            {addLoading ? (
                              <div className="flex items-center">
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Sharing...
                              </div>
                            ) : (
                              'Share'
                            )}
                          </button>
                        </div>
                        {addError && (
                          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-600 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                              {addError}
                            </p>
                          </div>
                        )}
                    </div>
                )}
                <div className="px-6 pb-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4 mt-2 flex items-center gap-2">
                      <FiUsers className="w-4 h-4" />
                      People with access
                    </h3>
                    <div className="space-y-3">
                      {/* Owner card */}
                      <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-[#9f76ff]/5 to-transparent border border-[#9f76ff]/10 hover:border-[#9f76ff]/20 transition-all duration-200">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <Avatar user={user} size={44} />
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-[#9f76ff] to-[#8b65e6] rounded-full flex items-center justify-center shadow-lg">
                              <FiUser className="w-2.5 h-2.5 text-white" />
                            </div>
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{user.firstName} {user.lastName} <span className="text-[#9f76ff] text-sm font-medium">(You)</span></div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </div>
                        <div className="px-3 py-1.5 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] text-white text-xs font-semibold rounded-full shadow-sm">
                          Owner
                        </div>
                      </div>
                      {/* Collaborators */}
                      {(permissionsModalQuiz.collaborators || []).map((collab) => (
                        <div key={collab._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50/50 hover:bg-gray-100/50 border border-gray-100 hover:border-gray-200 transition-all duration-200 group">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <Avatar user={collab} size={44} />
                              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center shadow-lg">
                                <FiUsers className="w-2.5 h-2.5 text-white" />
                              </div>
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">{collab.firstName} {collab.lastName}</div>
                              <div className="text-sm text-gray-500">{collab.email}</div>
                            </div>
                          </div>
                          {permissionsModalQuiz.userRole === 'owner' ? (
                            <div className="flex items-center gap-3">
                              <button 
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-200 disabled:opacity-50 disabled:cursor-not-allowed group-hover:opacity-100 opacity-0" 
                                onClick={() => handleRemoveCollaborator(collab._id)} 
                                disabled={removeLoading === collab._id} 
                                title="Remove collaborator"
                              >
                                {removeLoading === collab._id ? (
                                  <div className="w-4 h-4 border border-gray-300 border-t-red-500 rounded-full animate-spin"></div>
                                ) : (
                                  <FiTrash2 className="w-4 h-4" />
                                )}
                              </button>
                              <div className="px-3 py-1.5 bg-teal-100 text-teal-700 text-xs font-semibold rounded-full">
                                Collaborator
                              </div>
                            </div>
                          ) : (
                            <div className="px-3 py-1.5 bg-teal-100 text-teal-700 text-xs font-semibold rounded-full">
                              Collaborator
                            </div>
                          )}
                        </div>
                      ))}
                      
                      {/* Empty state */}
                      {(!permissionsModalQuiz.collaborators || permissionsModalQuiz.collaborators.length === 0) && (
                        <div className="text-center py-8">
                          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                            <FiUsers className="w-6 h-6 text-gray-400" />
                          </div>
                          <p className="text-sm text-gray-500">No collaborators yet</p>
                          <p className="text-xs text-gray-400 mt-1">Add people by email to share this quiz</p>
                        </div>
                      )}
                    </div>
                </div>
                </>
            )}
          </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu.visible && (
        <div style={{ top: contextMenu.y, left: contextMenu.x }} className="absolute bg-white rounded-md shadow-lg border z-50 p-2" onClick={(e) => e.stopPropagation()}>
          <div className="flex gap-2">
            {Object.entries(colorConfig).map(([color, config]) => (
              <button key={color} onClick={() => handleColorChange(contextMenu.unitName, color)} className={`w-6 h-6 rounded-full ${config.bg} hover:ring-2 hover:ring-offset-1 ring-gray-400`} title={color.charAt(0).toUpperCase() + color.slice(1)} />
            ))}
          </div>
        </div>
      )}
      
      {/* Main Content */}
      <div className="relative w-full p-8 h-screen bg-white ml-[60px] overflow-y-auto">
        <div className="max-w-7xl mx-auto h-full flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center text-xl text-gray-500 font-light">
              <Link to="/home" className="hover:text-[#9f76ff]">Home</Link>
              <span className="mx-2">/</span>
              {currentUnit ? (
                <>
                  <button onClick={() => setCurrentUnit(null)} className="hover:text-[#9f76ff]">{courseName}</button>
                  <span className="mx-2">/</span>
                  <span className="text-gray-900 font-semibold">{currentUnit}</span>
                </>
              ) : (
                <span className="text-gray-900 font-semibold">{courseName}</span>
              )}
            </div>
          </div>
          <div className="flex gap-3">
            <button className="text-[#9f76ff] px-3 py-2 rounded-lg flex text-[0.95rem] items-center hover:text-[#7f5bd1]" onClick={() => setShowAddUnitModal(true)}><FiPlus className="mr-2" />Add Unit</button>
            <button className="text-[#9f76ff] px-3 py-2 rounded-lg flex text-[0.95rem] items-center hover:text-[#7f5bd1]" onClick={() => navigate(`/courses/${id}/quizzes`)}><FiPlus className="mr-2" />Create Quiz</button>
          </div>

          {/* Two-column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-grow mt-4">
            {/* Left Column: File Explorer */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
              <div className="flex-grow overflow-y-auto">
                <div className="h-full">
                  <div className="flex items-center border-b px-4 py-1 text-[0.7rem] font-medium text-gray-500 uppercase tracking-wider sticky top-0 bg-white z-10">
                    <div className="flex-grow pl-10">Topic</div>
                    {currentUnit === null ? (
                      <div className="w-48 text-left">Modified</div>
                    ) : (
                      <>
                        <div className="w-40 text-left">Created</div>
                        <div className="w-40 text-left">Owner</div>
                        <div className="w-56 text-left flex items-center gap-1"><MdEdit className="inline mr-1" /> Activity</div>
                      </>
                    )}
                    <div className="w-12" />
                  </div>
                  {currentUnit === null ? (
                    <div className="divide-y divide-gray-100">
                      {Object.entries(groupQuizzesByUnit()).map(([unit, unitQuizzes]) => (
                        <div key={unit} onContextMenu={(e) => unit !== 'Other' && handleContextMenu(e, unit)} className="group flex items-center px-4 py-4 hover:bg-blue-50 cursor-pointer">
                          <div className="flex items-center flex-grow truncate" onClick={() => setCurrentUnit(unit)}>
                            <FiFolder className={`w-5 h-5 mr-4 flex-shrink-0 ${getUnitColorClass(unit)}`} />
                            <span className="text-md text-slate-700">{unit}</span>
                          </div>
                          <div className="w-48 text-left text-sm text-gray-500" onClick={() => setCurrentUnit(unit)}>{getLatestQuizDateForUnit(unitQuizzes) ? formatDate(getLatestQuizDateForUnit(unitQuizzes)) : '--'}</div>
                          <div className="w-12 flex justify-center relative">
                            {unit !== 'Other' && (
                              <>
                                <button onClick={(e) => { e.stopPropagation(); setOpenMenuUnitName(unit === openMenuUnitName ? null : unit); }} className="text-gray-400 opacity-0 group-hover:opacity-100 hover:text-[#9f76ff]" title="Unit Actions">
                                  <FiMoreHorizontal size={18} />
                                </button>
                                {openMenuUnitName === unit && (
                                  <div className="absolute right-0 top-8 z-20 bg-white border rounded shadow-lg w-40 py-2 flex flex-col text-sm">
                                    <button className="flex items-center px-4 py-2 text-red-600 hover:bg-gray-100 w-full text-left" onClick={() => { setDeletingUnitName(unit); setOpenMenuUnitName(null); }}>
                                      <FiTrash2 className="mr-2" /> Delete Unit
                                    </button>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {(groupQuizzesByUnit()[currentUnit] || []).length > 0 ? (
                        (groupQuizzesByUnit()[currentUnit] || []).map((quiz) => (
                          <div key={quiz._id} className="group flex items-center px-4 py-4 hover:bg-blue-50">
                            <Link to={`/courses/${id}/quizzes/${quiz._id}`} className="flex items-center flex-grow truncate">
                              <FiFileText className="w-6 h-6 text-slate-500 mr-4 flex-shrink-0" />
                              <span className="text-slate-800 text-sm truncate max-w-[170px]">{quiz.title}</span>
                              {quiz.userRole === 'collaborator' && <FiUsers className="w-4 h-4 text-blue-500 ml-2 flex-shrink-0" title="Shared with you" />}
                            </Link>
                            <div className="w-40 text-left text-sm text-gray-500">{quiz.createdAt ? formatDate(quiz.createdAt) : '--'}</div>
                            <div className="w-40 text-left text-sm text-gray-500">{quiz.owner ? `${quiz.owner.firstName || ''} ${quiz.owner.lastName || ''}`.trim() || quiz.owner.email : '--'}</div>
                            <div className="w-56 text-left text-sm text-gray-500 flex items-center gap-1">
                              <MdEdit className="inline mr-1" />{quiz.lastEditedBy ? `${quiz.lastEditedBy.firstName || ''} ${quiz.lastEditedBy.lastName || ''}`.trim() || quiz.lastEditedBy.email : '--'}<span className="mx-1">|</span>{quiz.updatedAt ? formatDate(quiz.updatedAt) : '--'}
                            </div>
                            <div className="w-12 flex justify-center relative">
                              <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpenMenuQuizId(quiz._id === openMenuQuizId ? null : quiz._id); }} className="text-gray-400 hover:text-[#9f76ff]" title="Quiz Actions"><FiMoreHorizontal size={18} /></button>
                              {openMenuQuizId === quiz._id && (
                                <div className="absolute right-0 top-8 z-20 bg-white border rounded shadow-lg w-48 py-2 flex flex-col text-sm" onClick={(e) => e.stopPropagation()}>
                                  <button 
                                    className="flex items-center px-4 py-2 text-black hover:bg-gray-100 w-full text-left disabled:opacity-50 disabled:cursor-not-allowed" 
                                    onClick={() => handleCopyQuiz(quiz._id)}
                                    disabled={copyingQuizId === quiz._id}
                                  >
                                    {copyingQuizId === quiz._id ? (
                                      <div className="w-4 h-4 border border-gray-300 border-t-blue-500 rounded-full animate-spin mr-2"></div>
                                    ) : (
                                      <FiCopy className="mr-2" />
                                    )}
                                    Create a Copy
                                  </button>
                                  <button 
                                    className="flex items-center px-4 py-2 text-black hover:bg-gray-100 w-full text-left disabled:opacity-50 disabled:cursor-not-allowed" 
                                    onClick={() => handleDownloadQuizPdf(quiz)}
                                    disabled={downloadingPdfQuizId === quiz._id}
                                  >
                                    {downloadingPdfQuizId === quiz._id ? (
                                      <div className="w-4 h-4 border border-gray-300 border-t-blue-500 rounded-full animate-spin mr-2"></div>
                                    ) : (
                                      <FiDownload className="mr-2" />
                                    )}
                                    Download PDF
                                  </button>
                                  <button className="flex items-center px-4 py-2 text-black hover:bg-gray-100 w-full text-left" onClick={() => { handleOpenPermissionsModal(quiz); setOpenMenuQuizId(null); }}><CiShare1 className="mr-2" /> Share</button>
                                  {user && quiz.userRole === 'owner' && <button className="flex items-center px-4 py-2 text-red-600 hover:bg-gray-100 w-full text-left" onClick={() => { setDeletingQuizId(quiz._id); setOpenMenuQuizId(null); }}><FiTrash2 className="mr-2" /> Delete</button>}
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-slate-500 text-sm">No quizzes in this unit.</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Curriculum */}
            <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center mb-6"><FiBookOpen className="mr-2 text-[#9f76ff]" />Curriculum</h2>
              <div className="mb-6">
                <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="application/pdf" />
                <button onClick={() => fileInputRef.current?.click()} className={`w-full py-8 px-4 border-2 border-dashed rounded-lg text-center hover:border-[#9f76ff] group ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isUploading}>
                  <FiUpload className="mx-auto mb-2 text-gray-400 group-hover:text-[#9f76ff] w-8 h-8" />
                  <p className="text-gray-600 group-hover:text-[#9f76ff]">{isUploading ? 'Uploading...' : 'Click to upload curriculum'}</p>
                  <p className="text-gray-400 text-sm mt-1">PDF up to 10MB</p>
                </button>
                {uploadError && <p className="mt-2 text-red-500 text-sm">{uploadError}</p>}
              </div>
              <div className="flex-grow space-y-3 overflow-y-auto">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Uploaded Files</h3>
                <div className="border rounded-lg divide-y">
                  {curriculumFiles.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">No files uploaded.</div>
                  ) : (
                    curriculumFiles.map((file) => (
                      <div key={file._id} className="p-3 flex items-center justify-between hover:bg-gray-50">
                        <div className="flex items-center min-w-0">
                          <FiFileText className="text-gray-400 mr-2 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-700 truncate">{file.filename}</p>
                            <div className="flex items-center text-xs text-gray-500 space-x-2">
                              <span>{formatFileSize(file.size)}</span><span>•</span><span>{formatDate(file.uploadDate)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <button onClick={() => handleDownload(file._id, file.filename)} className="text-gray-500 hover:text-[#9f76ff]" title="Download"><FiDownload size={16} /></button>
                          <button onClick={() => handleDeleteFile(file._id)} className="text-red-500 hover:text-red-700" title="Delete"><FiTrash2 size={16} /></button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum Upload Limit Modal */}
      <LimitModal
        isOpen={showCurriculumLimitModal}
        onClose={() => {
          setShowCurriculumLimitModal(false);
          setUploadError(null); // Clear any upload errors when closing modal
        }}
        title="Curriculum Upload Limit Reached"
        message="You've reached your monthly limit for curriculum uploads. Upgrade your plan to upload more curriculum files or wait for your usage to reset."
        featureName="curriculum uploads"
        usageInfo={curriculumUsage}
        upgradeUrl="/settings"
      />
    </div>
  );
};

export default Course;
