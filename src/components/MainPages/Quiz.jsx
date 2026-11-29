// src/components/MainPages/Quiz.jsx

/**
 * @file Quiz.jsx
 * @description This component serves as the main interface for creating and editing a quiz.
 * @highlight This is a feature-rich page with a two-panel layout for building quizzes, previewing them as PDFs, and interacting with an AI assistant.
 *
 * This component features:
 * - A two-panel layout:
 *   - The left panel (`QCards`) is for building the quiz, including setting the title and managing questions.
 *   - The right panel is a switchable view that can display a Desmos calculator, a PDF preview of the quiz, a solution key, or an AI chat assistant.
 * - PDF generation for both the quiz and its solution key using LaTeX on the backend.
 * - Integration with a Desmos graphing calculator, allowing users to visualize mathematical expressions.
 * - An AI-powered chat (`ChatUI`) that can help generate questions and add them directly to the quiz.
 * - State management for quiz data (title, questions, spacings), UI state (panel visibility, loading states), and generated PDF URLs.
 * - A collapsible right panel to maximize the quiz-building area.
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useState, useEffect, useRef, useCallback } from 'react';
import 'mathlive';
import '../math-live.css';
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from 'axios';
import { pdfjs } from 'react-pdf';
import DesmosCalculator from '../QuizR/DesmosCalculator';
import QCards from '../QuizL/Qcards';
import PdfPreview from '../QuizR/PdfPreview';
import ChatUI from '../QuizR/ChatUI';
import ExpandableSidebar from '../Sidebars/ExpandableSidebar';
import SolutionKey from '../QuizR/SolutionKey';
import ViewPanelToggle from '../QuizR/ViewToggle';
import { FaSave } from 'react-icons/fa';
import { FiAlertTriangle } from 'react-icons/fi';
import Modal from '../Utilities/Modal';
import PdfSettingsModal from '../Utilities/PdfSettingsModal';
import { useAuth, useSubscription } from '../../context/AuthContext';


// ----------------------------------------------------------------
// Configuration
// ----------------------------------------------------------------

// Configure the PDF.js worker to avoid issues with rendering PDFs.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

// Regex to find Base64 image strings wrapped in [[GRAPH:...]] or [[IMAGE:...]] for PDF generation.
const GRAPH_IMAGE_REGEX = /\[\[GRAPH:(data:image\/(?:png|jpeg|jpg|gif);base64,.*?)]]/g;
const CUSTOM_IMAGE_REGEX = /\[\[IMAGE:(data:image\/(?:png|jpeg|jpg|gif);base64,.*?)]]/g;

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

const Quiz = () => {
  // ----------------------------------------------------------------
  // State Management
  // ----------------------------------------------------------------

  // UI State
  const [rightPanelView, setRightPanelView] = useState('chat');
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isGeneratingSolutionPdf, setIsGeneratingSolutionPdf] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showMissingTitleModal, setShowMissingTitleModal] = useState(false);
  const [showTitleWarningModal, setShowTitleWarningModal] = useState(false);
  
  // Data State
  const [title, setTitle] = useState('');
  const [pdfSettings, setPdfSettings] = useState({});
  const [questions, setQuestions] = useState([]);
  const [spacings, setSpacings] = useState({});
  const [pdfUrl, setPdfUrl] = useState(null);
  const [solutionPdfUrl, setSolutionPdfUrl] = useState(null);
  const [desmosExpressions, setDesmosExpressions] = useState([]);
  const [questionParams, setQuestionParams] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState('Other');
  
  // Unsaved changes tracking
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedState, setLastSavedState] = useState(null);
  const [isQuizDataLoaded, setIsQuizDataLoaded] = useState(false);
  
  // Modal state
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);
  const [showNoQuestionsModal, setShowNoQuestionsModal] = useState(false);
  const [showPdfSettingsModal, setShowPdfSettingsModal] = useState(false);
  
  // Refs
  const chatUICallbackRef = useRef();
  const desmosCalculatorRef = useRef(null);
  
  const { courseId, quizId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { canUseFeature, getUsageInfo, refreshSubscription } = useSubscription();

  // ----------------------------------------------------------------
  // Effects and Lifecycle
  // ----------------------------------------------------------------

  /**
   * Cleans up the generated PDF object URLs when the component unmounts
   * to prevent memory leaks.
   */
  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      if (solutionPdfUrl) URL.revokeObjectURL(solutionPdfUrl);
    };
  }, [pdfUrl, solutionPdfUrl]);

  /**
   * Simulates a brief loading period on initial component mount to ensure
   * all elements are ready before displaying the page.
   */
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  /**
   * Track changes to quiz data and determine if there are unsaved changes
   */
  useEffect(() => {
    // Don't check for changes if quiz data hasn't been loaded yet or we don't have a saved state
    if (!isQuizDataLoaded || !lastSavedState) {
      return;
    }

    const currentState = {
      title: title.trim(),
      pdfSettings: JSON.stringify(pdfSettings),
      questions: JSON.stringify(questions),
      spacings: JSON.stringify(spacings),
      selectedUnit
    };

    const hasChanges = 
      currentState.title !== lastSavedState.title ||
      currentState.pdfSettings !== lastSavedState.pdfSettings ||
      currentState.questions !== lastSavedState.questions ||
      currentState.spacings !== lastSavedState.spacings ||
      currentState.selectedUnit !== lastSavedState.selectedUnit;
    
    setHasUnsavedChanges(hasChanges);
  }, [title, pdfSettings, questions, spacings, selectedUnit, lastSavedState, isQuizDataLoaded]);

  /**
   * Callback to initialize saved state after quiz data is loaded
   */
  const handleQuizDataLoaded = (loadedData) => {
    // Set the PDF settings from loaded data
    if (loadedData?.pdfSettings) {
      setPdfSettings(loadedData.pdfSettings);
    }
    
    const savedState = {
      title: loadedData?.title?.trim() || title.trim(),
      pdfSettings: JSON.stringify(loadedData?.pdfSettings || pdfSettings),
      questions: JSON.stringify(loadedData?.questions || questions),
      spacings: JSON.stringify(loadedData?.spacings || spacings),
      selectedUnit: loadedData?.selectedUnit || selectedUnit
    };
    
    setLastSavedState(savedState);
    setHasUnsavedChanges(false);
    setIsQuizDataLoaded(true); // Mark that quiz data has been loaded
  };

  /**
   * Add beforeunload event listener to warn users about unsaved changes
   */
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return 'You have unsaved changes. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // ----------------------------------------------------------------
  // PDF Generation and Handling
  // ----------------------------------------------------------------

  /**
   * Validates if the quiz has any questions
   */
  const hasQuestions = () => {
    return questions && questions.length > 0;
  };

  /**
   * Validates if the title contains special characters that can break LaTeX compilation
   * @param {string} title - The title to validate
   * @returns {boolean} - True if title contains problematic characters, false otherwise
   */
  const hasProblematicCharacters = (title) => {
    if (!title || typeof title !== 'string') return false;
    
    // Characters that can break LaTeX compilation when used in titles
    const problematicChars = ['\\', '{', '}', '&', '%', '$', '#', '^', '_', '~'];
    return problematicChars.some(char => title.includes(char));
  };

  /**
   * Handles PDF generation
   */
  const handlePdfGenerationClick = () => {
    // Check if quiz has questions before generating PDF
    if (!hasQuestions()) {
      setShowNoQuestionsModal(true);
      return;
    }
    
    // Check if title contains problematic characters
    if (hasProblematicCharacters(title)) {
      setShowTitleWarningModal(true);
      return;
    }
    
    // Generate the PDF directly
    handleRefreshPdf();
  };

  /**
   * Handles solution PDF generation
   */
  const handleSolutionPdfGenerationClick = () => {
    // Check if quiz has questions before generating solution PDF
    if (!hasQuestions()) {
      setShowNoQuestionsModal(true);
      return;
    }
    
    // Check if title contains problematic characters
    if (hasProblematicCharacters(title)) {
      setShowTitleWarningModal(true);
      return;
    }
    
    // Generate the solution PDF directly
    handleRefreshSolutionPdf();
  };

  /**
   * Generates a PDF with specific settings (used when settings are updated)
   */
  const handleRefreshPdfWithSettings = async (settingsToUse = pdfSettings) => {
    try {
      setIsGeneratingPdf(true);
      
      // Clean up old URL before creating new one
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
        setPdfUrl(null);
      }
      
      const base64Images = {};
      questions.forEach(question => {
        const textAndChoices = [question.question, ...(question.choices || [])];
        textAndChoices.forEach(text => {
          // Extract GRAPH images
          let match;
          while ((match = GRAPH_IMAGE_REGEX.exec(text)) !== null) {
            base64Images[match[1]] = null;
          }
          GRAPH_IMAGE_REGEX.lastIndex = 0;
          
          // Extract IMAGE images
          while ((match = CUSTOM_IMAGE_REGEX.exec(text)) !== null) {
            base64Images[match[1]] = null;
          }
          CUSTOM_IMAGE_REGEX.lastIndex = 0;
        });
      });

      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/generate-pdf`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          pdfSettings: settingsToUse, // Use the passed settings directly
          questions,
          spacings,
          base64Images: Object.keys(base64Images),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`PDF generation failed. Please try again in a moment.`);
      }

      const pdfBlob = await response.blob();
      const newUrl = URL.createObjectURL(pdfBlob);
      setPdfUrl(newUrl);
      
      // Refresh subscription data to update usage counters
      await refreshSubscription();
    } catch (error) {
      console.error("Error refreshing PDF:", error);
      alert("Unable to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  /**
   * Generates a PDF of the current quiz by sending the quiz data to the backend.
   * It extracts Base64 images from questions to be embedded in the PDF.
   */
  const handleRefreshPdf = async () => {
    return handleRefreshPdfWithSettings(pdfSettings);
  };

  /**
   * Generates a solution key PDF with specific settings (used when settings are updated)
   */
  const handleRefreshSolutionPdfWithSettings = async (settingsToUse = pdfSettings) => {
    try {
      setIsGeneratingSolutionPdf(true);
      
      // Clean up old URL before creating new one
      if (solutionPdfUrl) {
        URL.revokeObjectURL(solutionPdfUrl);
        setSolutionPdfUrl(null);
      }
      
      const base64Images = {};
      questions.forEach(question => {
        const textAndChoices = [question.question, ...(question.choices || [])];
        textAndChoices.forEach(text => {
          // Extract GRAPH images
          let match;
          while ((match = GRAPH_IMAGE_REGEX.exec(text)) !== null) {
            base64Images[match[1]] = null;
          }
          GRAPH_IMAGE_REGEX.lastIndex = 0;
          
          // Extract IMAGE images
          while ((match = CUSTOM_IMAGE_REGEX.exec(text)) !== null) {
            base64Images[match[1]] = null;
          }
          CUSTOM_IMAGE_REGEX.lastIndex = 0;
        });
      });

      const token = localStorage.getItem('token');
      const requestBody = {
        title,
        pdfSettings: settingsToUse, // Use the passed settings directly
        questions,
        spacings,
        base64Images: Object.keys(base64Images),
      };
      
      console.log('Solution Key Request Body:', JSON.stringify(requestBody, null, 2));
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/generate-pdf/solution-key`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Solution key generation failed. Please try again in a moment.`);
      }

      const blob = await response.blob();
      const newSolutionPdfUrl = URL.createObjectURL(blob);
      setSolutionPdfUrl(newSolutionPdfUrl);
      
      // Refresh subscription data to update usage counters
      await refreshSubscription();
    } catch (error) {
      console.error("Error refreshing solution PDF:", error);
      alert("Unable to generate solution key. Please try again.");
    } finally {
      setIsGeneratingSolutionPdf(false);
    }
  };

  /**
   * Generates a PDF of the solution key for the current quiz.
   */
  const handleRefreshSolutionPdf = async () => {
    return handleRefreshSolutionPdfWithSettings(pdfSettings);
  };

  /**
   * Triggers the download of the generated quiz PDF.
   */
  const handleDownloadPdf = () => {
    if (pdfUrl) {
      const a = document.createElement("a");
      a.href = pdfUrl;
      a.download = "questions.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  /**
   * Triggers the download of the generated solution key PDF.
   */
  const handleDownloadSolutionPdf = () => {
    if (solutionPdfUrl) {
      const a = document.createElement("a");
      a.href = solutionPdfUrl;
      a.download = "solution_key.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  /**
   * Handles opening the PDF settings modal
   */
  const handlePdfSettingsClick = () => {
    setShowPdfSettingsModal(true);
  };

  /**
   * Generates and downloads a Word document of the current quiz
   */
  const handleWordDocumentGeneration = async () => {
    // Check if quiz has questions before generating Word document
    if (!hasQuestions()) {
      setShowNoQuestionsModal(true);
      return;
    }
    
    // Check if title contains problematic characters
    if (hasProblematicCharacters(title)) {
      setShowTitleWarningModal(true);
      return;
    }
    
    try {
      setIsGeneratingPdf(true); // Reuse the same loading state
      
      // Extract base64 images from questions
      const base64Images = {};
      questions.forEach(question => {
        const textAndChoices = [question.question, ...(question.choices || [])];
        textAndChoices.forEach(text => {
          // Extract GRAPH images
          let match;
          while ((match = GRAPH_IMAGE_REGEX.exec(text)) !== null) {
            base64Images[match[1]] = null;
          }
          GRAPH_IMAGE_REGEX.lastIndex = 0;
          
          // Extract IMAGE images
          while ((match = CUSTOM_IMAGE_REGEX.exec(text)) !== null) {
            base64Images[match[1]] = null;
          }
          CUSTOM_IMAGE_REGEX.lastIndex = 0;
        });
      });

      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/generate-word`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          wordSettings: pdfSettings, // Reuse PDF settings for Word document
          questions,
          spacings,
          base64Images: Object.keys(base64Images),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Word document generation failed. Please try again in a moment.`);
      }

      // Download the Word document
      const wordBlob = await response.blob();
      const url = URL.createObjectURL(wordBlob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title || 'quiz'}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      
      // Refresh subscription data to update usage counters
      await refreshSubscription();
    } catch (error) {
      console.error("Error generating Word document:", error);
      alert("Unable to generate Word document. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  /**
   * Handles saving PDF settings and regenerating PDF
   */
  const handlePdfSettingsSave = (newSettings) => {
    // Check if quiz has questions before regenerating PDF
    if (!hasQuestions()) {
      setShowNoQuestionsModal(true);
      return;
    }
    
    // Update settings state
    setPdfSettings(newSettings);
    
    // Regenerate the appropriate PDF with the NEW settings directly
    setTimeout(() => {
      if (rightPanelView === 'pdf') {
        handleRefreshPdfWithSettings(newSettings);
      } else if (rightPanelView === 'solution') {
        handleRefreshSolutionPdfWithSettings(newSettings);
      } else {
        // If not currently viewing PDF, default to regenerating regular PDF
        handleRefreshPdfWithSettings(newSettings);
      }
    }, 100);
  };

  // ----------------------------------------------------------------
  // Component Interaction and Callbacks
  // ----------------------------------------------------------------

  /**
   * Handles the "Graph" action from a question card, which sends LaTeX expressions
   * to the Desmos calculator and switches the right panel to the Desmos view.
   * @param {string[]} latexExpressions - An array of LaTeX expressions to plot.
   */
  const handleGraphFromCard = (latexExpressions) => {
    setDesmosExpressions(latexExpressions);
    setRightPanelView('desmos');
    setIsRightPanelOpen(true);
  };

  /**
   * Adds a new question (typically from the Chat UI) to the quiz.
   * It formats the question to ensure it has all the necessary properties and
   * inserts it into the questions array in a logical order (MC questions together).
   * @param {Object} question - The question object to add.
   */
  const handleAddToQuiz = useCallback((question) => {
    const formattedQuestion = {
      ...question,
      _id: question._id || `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      grade: question.grade || 10,
      level: question.level || 1,
      subject: question.subject || 'Mathematics',
      chapter: question.chapter || 'General',
      flags: question.flags || [],
      steps: question.steps || 1
    };
    setQuestions(prev => {
      const isMC = formattedQuestion.type === 'MC';
      const isNR = formattedQuestion.type === 'NR';
      let insertIndex = prev.length;
      if (isMC) {
        const lastMcIndex = prev.reduce((acc, q, index) => q.type === 'MC' ? index : acc, -1);
        insertIndex = lastMcIndex + 1;
      } else if (isNR) {
        // Insert NR questions after both MC and WR (at the end)
        insertIndex = prev.length;
      }
      return [...prev.slice(0, insertIndex), formattedQuestion, ...prev.slice(insertIndex)];
    });
  }, []);

  /**
   * Saves the current quiz data to the backend.
   * This function handles both creating a new quiz and updating an existing one.
   * It also transfers chat messages if a new quiz is being created.
   * @param {Object} quizData - The quiz data to save.
   * @returns {Object} The saved quiz data from the server.
   */
  const onQuizSave = async (quizData) => {
    try {
      const token = localStorage.getItem('token');
      let response;

      if (quizId) {
        response = await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/courses/${courseId}/quizzes/${quizId}`,
          quizData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/courses/${courseId}/quizzes`,
          quizData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      
      const savedQuiz = response.data;

      if (!quizId && chatUICallbackRef.current?.transferMessages && savedQuiz._id) {
        try {
          await chatUICallbackRef.current.transferMessages(savedQuiz._id);
          console.log('Chat messages transferred to new quiz:', savedQuiz._id);
        } catch (transferError) {
          console.error('Error transferring messages:', transferError);
        }
      }
      return savedQuiz;
    } catch (error) {
      console.error('Error saving quiz:', error.response ? error.response.data : error.message);
      throw error;
    }
  };

  const handleQuizSave = async () => {
    if (!title.trim()) {
      setShowMissingTitleModal(true);
      return;
    }
  
    setIsSaving(true);
  
    const questionsToSave = questions.map(q => ({
      ...q,
      // Ensure type is preserved, especially for NR
      type: q.type || (q.questionType === 'NR' ? 'NR' : (q.choices?.length ? 'MC' : 'WR')),
      // Maintain compatibility if backend still reads questionType for NR in some flows
      ...(q.type === 'NR' || q.questionType === 'NR' ? { questionType: 'NR' } : {}),
      originalQuestion: q.originalQuestion || q._id,
    }));
  
    const quizData = {
      title,
      unit: selectedUnit,
      questions: questionsToSave.map(q => ({
        originalQuestion: q.originalQuestion || undefined,
        grade: q.grade,
        level: q.level,
        subject: q.subject,
        chapter: q.chapter,
        question: q.question,
        choices: q.choices || [],
        answer: q.answer,
        steps: q.steps,
        answerIndex: q.answerIndex,
        flags: q.flags || [],
        type: q.type,
        ...(q.type === 'NR' ? { questionType: 'NR' } : {}),
        ...(q._id && { _id: q._id }),
        ...(q.solution && { solution: q.solution }),
      })),
    };
  
    try {
      const savedQuiz = await onQuizSave(quizData);
      
      // Update the saved state to reflect successful save
      setLastSavedState({
        title: title.trim(),
        pdfSettings: JSON.stringify(pdfSettings),
        questions: JSON.stringify(questions),
        spacings: JSON.stringify(spacings),
        selectedUnit
      });
      setHasUnsavedChanges(false);
      
      if (!quizId && savedQuiz?._id) {
        navigate(`/courses/${courseId}/quizzes/${savedQuiz._id}`);
      }
    } catch (error) {
      alert('Unable to save quiz. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };


  /**
   * A callback function to get the message transfer function from the ChatUI component.
   * This is used to associate chat messages with a newly created quiz.
   * @param {Function} callback - The callback function from the ChatUI component.
   */
  const handleChatUICallback = (callback) => {
    chatUICallbackRef.current = callback;
  };

  /**
   * Callback function to update the selected unit from the QCards component.
   * @param {string} unit - The selected unit name.
   */
  const handleUnitChange = (unit) => {
    setSelectedUnit(unit);
  };

  /**
   * Handle navigation with unsaved changes warning
   */
  const handleNavigation = (path) => {
    if (hasUnsavedChanges) {
      setPendingNavigation(path);
      setShowUnsavedModal(true);
    } else {
      navigate(path);
    }
  };

  /**
   * Handle confirmation of navigation with unsaved changes (leave without saving)
   */
  const handleConfirmNavigation = () => {
    if (pendingNavigation) {
      navigate(pendingNavigation);
      setPendingNavigation(null);
    }
    setShowUnsavedModal(false);
  };

  /**
   * Handle saving changes and then navigating
   */
  const handleSaveAndNavigate = async () => {
    if (!title.trim()) {
      setShowMissingTitleModal(true);
      return;
    }

    try {
      // Use the same save logic as the main save button
      const questionsToSave = questions.map(q => ({
        ...q,
        originalQuestion: q.originalQuestion || q._id,
      }));
    
      const quizData = {
        title,
        unit: selectedUnit,
        questions: questionsToSave.map(q => ({
          originalQuestion: q.originalQuestion || undefined,
          grade: q.grade,
          level: q.level,
          subject: q.subject,
          chapter: q.chapter,
          question: q.question,
          choices: q.choices || [],
          answer: q.answer,
          steps: q.steps,
          answerIndex: q.answerIndex,
          flags: q.flags || [],
          ...(q._id && { _id: q._id }),
          ...(q.solution && { solution: q.solution }),
        })),
      };

      await onQuizSave(quizData);
      
      // Update the saved state
      setLastSavedState({
        title: title.trim(),
        pdfSettings: JSON.stringify(pdfSettings),
        questions: JSON.stringify(questions),
        spacings: JSON.stringify(spacings),
        selectedUnit
      });
      setHasUnsavedChanges(false);

      // Now navigate
      if (pendingNavigation) {
        navigate(pendingNavigation);
        setPendingNavigation(null);
      }
      setShowUnsavedModal(false);
    } catch (error) {
      alert('Unable to save quiz. Please try again.');
    }
  };

  /**
   * Handle canceling navigation
   */
  const handleCancelNavigation = () => {
    setPendingNavigation(null);
    setShowUnsavedModal(false);
  };

  // ----------------------------------------------------------------
  // Component Render
  // ----------------------------------------------------------------

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <ExpandableSidebar allowExpanding={false} />
      <div className={`relative h-screen bg-white grid transition-[grid-template-columns] duration-500 ml-[60px] ${isRightPanelOpen ? 'grid-cols-[1fr_45vw]' : 'grid-cols-[1fr_0]'}`}>
        
        {/* Left Panel: Quiz Builder */}
        <div className="relative h-full overflow-y-auto">
          <div className="absolute top-2 right-2 z-50 space-x-2 group inline-block">
            <button
                onClick={handleQuizSave}
                className={`relative px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 flex items-center shadow-md hover:shadow-lg ${
                  hasUnsavedChanges 
                    ? 'bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-800 hover:to-slate-900 text-white' 
                    : 'bg-gradient-to-r from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 text-slate-600 border border-slate-300'
                }`}
                disabled={isSaving}
            >
                {/* Yellow circle indicator for unsaved changes */}
                {hasUnsavedChanges && !isSaving && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse border-2 border-white shadow-sm" />
                )}
                
                {isSaving ? (
                    <div className="flex items-center">
                        <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Saving...</span>
                    </div>
                ) : (
                  <div className='flex items-center'>
                    <FaSave className="w-4 h-4 mr-2" />
                    <span>{hasUnsavedChanges ? 'Save Changes' : 'All Saved'}</span>
                  </div>
                )}
            </button>
          </div>
          <QCards
            questionParams={questionParams}
            setQuestionParams={setQuestionParams}
            courseId={courseId}
            quizId={quizId}
            title={title}
            setTitle={setTitle}
            questions={questions}
            setQuestions={setQuestions}
            spacings={spacings}
            setSpacings={setSpacings}
            onGraph={handleGraphFromCard}
            onUnitChange={handleUnitChange}
            selectedUnit={selectedUnit}
            desmosCalculatorRef={desmosCalculatorRef}
            onNavigate={handleNavigation}
            onQuizDataLoaded={handleQuizDataLoaded}
          />
        </div>

        {/* Right Panel: Switchable Views (Desmos, PDF, Chat, Solution Key) */}
        <div className={`h-full bg-white border-l shadow transition-opacity duration-300 relative ${isRightPanelOpen ? 'opacity-100' : 'opacity-0'}`}>
          <div className="relative w-full h-full">
            <div className="h-full relative">
              <div className={`${rightPanelView === 'desmos' ? 'block' : 'hidden'} absolute inset-0`}>
                <DesmosCalculator 
                  ref={desmosCalculatorRef}
                  expressionsToPlot={desmosExpressions} 
                />
              </div>
              <div className={`${rightPanelView === 'pdf' ? 'block' : 'hidden'} absolute inset-0`}>
                <PdfPreview 
                  key={pdfUrl || 'no-pdf'} 
                  pdfUrl={pdfUrl} 
                  onRefresh={handlePdfGenerationClick} 
                  onDownload={handleDownloadPdf} 
                  onWordDownload={handleWordDocumentGeneration}
                  onCustomHeader={handlePdfSettingsClick}
                  isLoading={isGeneratingPdf}
                />
              </div>
              <div className={`${rightPanelView === 'chat' ? 'block' : 'hidden'} absolute inset-0`}>
                <ChatUI 
                  key={`chat-${quizId || 'new'}`} 
                  onAddToQuiz={handleAddToQuiz} 
                  quizId={quizId} 
                  onQuizSaved={handleChatUICallback} 
                />
              </div>
              <div className={`${rightPanelView === 'solution' ? 'block' : 'hidden'} absolute inset-0`}>
                <SolutionKey 
                  key={solutionPdfUrl || 'no-solution'} 
                  pdfUrl={solutionPdfUrl} 
                  onRefresh={handleSolutionPdfGenerationClick} 
                  onDownload={handleDownloadSolutionPdf} 
                  onCustomHeader={handlePdfSettingsClick}
                  isLoading={isGeneratingSolutionPdf}
                />
              </div>
            </div>
            <ViewPanelToggle isRightPanelOpen={isRightPanelOpen} rightPanelView={rightPanelView} setRightPanelView={setRightPanelView} />
          </div>
        </div>
      </div>

      {/* Unsaved Changes Warning Modal */}
      <Modal
        isOpen={showUnsavedModal}
        onClose={handleCancelNavigation}
        title="Unsaved Changes"
        size="sm"
        closeOnBackdropClick={false}
        icon="⚠️"
      >
        <div className="text-center">
          {/* Icon */}
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 mb-4">
            <span className="text-2xl">⚠️</span>
          </div>

          {/* Message */}
          <p className="text-gray-600 mb-6 leading-relaxed">
            You have unsaved changes that will be lost. What would you like to do?
          </p>

          {/* Three Button Actions */}
          <div className="flex flex-col gap-3">
            <button
              onClick={handleSaveAndNavigate}
              className="
                px-6 py-2.5 bg-gradient-to-r from-slate-700 to-slate-800 
                hover:from-slate-800 hover:to-slate-900 text-white font-medium rounded-xl
                transition-all duration-200 ease-out
                focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-offset-2
                shadow-lg hover:shadow-xl
              "
            >
              Save Changes & Continue
            </button>
            <button
              onClick={handleConfirmNavigation}
              className="
                px-6 py-2.5 bg-gradient-to-r from-red-500 to-red-600 
                hover:from-red-600 hover:to-red-700 text-white font-medium rounded-xl
                transition-all duration-200 ease-out
                focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2
                shadow-lg hover:shadow-xl
              "
            >
              Leave Without Saving
            </button>
            <button
              onClick={handleCancelNavigation}
              className="
                px-6 py-2.5 text-gray-600 hover:text-gray-800 
                hover:bg-gray-100 rounded-xl font-medium
                transition-all duration-200 ease-out
                focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2
              "
            >
              Stay Here
            </button>
          </div>
        </div>
      </Modal>

      {/* Missing Title Modal */}
      <Modal
        isOpen={showMissingTitleModal}
        onClose={() => setShowMissingTitleModal(false)}
        title="Add a Title"
        size="sm"
        closeOnBackdropClick={false}
        icon={
          <span className="text-white text-lg">📝</span>
        }
      >
        <div className="text-center">
          {/* Icon */}
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-[#9f76ff]/10 to-[#9f76ff]/20 mb-4">
            <span className="text-2xl">📝</span>
          </div>

          {/* Message */}
          <p className="text-gray-600 mb-6 leading-relaxed">
            Please enter a title for your quiz before saving.
          </p>

          {/* Input */}
          <div className="mb-6">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter quiz title..."
              className="
                w-full px-4 py-3 border border-gray-200 rounded-xl
                focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]
                transition-all duration-200 ease-out
                bg-gray-50/50 focus:bg-white
                text-gray-900 placeholder-gray-400
              "
              autoFocus
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setShowMissingTitleModal(false)}
              className="
                px-6 py-2.5 text-gray-600 hover:text-gray-800 
                hover:bg-gray-100 rounded-xl font-medium
                transition-all duration-200 ease-out
                focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2
              "
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (title.trim()) {
                  setShowMissingTitleModal(false);
                }
              }}
              disabled={!title?.trim()}
              className="
                px-6 py-2.5 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] 
                hover:from-[#8b65e6] hover:to-[#7f5bd1] text-white font-medium rounded-xl
                transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
                focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:ring-offset-2
                disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                shadow-lg hover:shadow-xl
              "
            >
              Continue
            </button>
          </div>
        </div>
      </Modal>

      {/* No Questions Warning Modal */}
      <Modal
        isOpen={showNoQuestionsModal}
        onClose={() => setShowNoQuestionsModal(false)}
        title="No Questions Found"
        size="sm"
        closeOnBackdropClick={true}
        icon={
          <span className="text-white text-lg">⚠️</span>
        }
      >
        <div className="text-center">
          {/* Icon */}
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 mb-4">
            <span className="text-2xl">⚠️</span>
          </div>

          {/* Message */}
          <p className="text-gray-600 mb-6 leading-relaxed">
            This quiz doesn't have any questions yet. Please add some questions before generating a PDF.
          </p>

          {/* Actions */}
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setShowNoQuestionsModal(false)}
              className="
                px-6 py-2.5 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] 
                hover:from-[#8b65e6] hover:to-[#7f5bd1] text-white font-medium rounded-xl
                transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
                focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:ring-offset-2
                shadow-lg hover:shadow-xl
              "
            >
              Understood
            </button>
          </div>
        </div>
      </Modal>

      {/* Title Warning Modal */}
      <Modal
        isOpen={showTitleWarningModal}
        onClose={() => setShowTitleWarningModal(false)}
        title="Title Warning"
        size="sm"
        closeOnBackdropClick={true}
        icon={
          <FiAlertTriangle className="text-white text-lg" />
        }
      >
        <div className="text-center">
          {/* Icon */}
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-red-100 to-red-200 mb-4">
            <FiAlertTriangle className="text-2xl text-red-600" />
          </div>

          {/* Message */}
          <p className="text-gray-600 mb-6 leading-relaxed">
            Title cannot contain special characters or symbols.
          </p>

          {/* Actions */}
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setShowTitleWarningModal(false)}
              className="
                px-6 py-2.5 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6] 
                hover:from-[#8b65e6] hover:to-[#7f5bd1] text-white font-medium rounded-xl
                transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
                focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/30 focus:ring-offset-2
                shadow-lg hover:shadow-xl
              "
            >
              Understood
            </button>
          </div>
        </div>
      </Modal>

      {/* PDF Settings Modal */}
      <PdfSettingsModal
        isOpen={showPdfSettingsModal}
        onClose={() => setShowPdfSettingsModal(false)}
        onSave={handlePdfSettingsSave}
        currentSettings={pdfSettings}
      />

    </div>
  );
};

export default Quiz;
