// src/components/QuizL/Qcards.jsx

/**
 * @file QCards.jsx
 * @description The main component for building and editing a quiz. It manages questions, sections, and interactions with the backend.
 * @highlight This component is the core of the quiz builder, orchestrating question fetching, editing, saving, and dynamic UI updates.
 *
 * This component features:
 * - A dynamic form to set quiz parameters and fetch AI-generated questions.
 * - Displaying questions grouped by type (Multiple Choice, Written Response) in collapsible sections.
 * - Functionality to add new questions, either blank or AI-generated.
 * - Shuffling (replacing) existing questions with new AI-generated ones.
 * - Updating question content, choices, and correct answers.
 * - Deleting questions from the quiz.
 * - Adding and adjusting vertical spacing between questions for layout control.
 * - Saving the entire quiz (both new and existing ones) to the backend.
 * - A reporting modal to flag inappropriate or incorrect questions.
 * - Integration with a graphing utility by passing equations from question cards to a parent component.
 * - Role-based access control (e.g., collaborators cannot change the quiz unit).
 *
 * @param {object} props - The properties passed to the component.
 * @param {string} props.title - The current title of the quiz.
 * @param {function} props.setTitle - Function to update the quiz title.
 * @param {Array<object>} props.questions - The array of question objects for the quiz.
 * @param {function} props.setQuestions - Function to update the list of questions.
 * @param {object} props.spacings - An object managing the spacing between questions.
 * @param {function} props.setSpacings - Function to update the spacings.
 * @param {string} props.courseId - The ID of the course this quiz belongs to.
 * @param {string} props.quizId - The ID of the quiz, if editing an existing one.
 * @param {function} props.onGraph - Callback function to handle graph plotting requests.
 * @param {function} props.onQuizSave - Callback function to handle the quiz saving logic.
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import 'mathlive';
import '../math-live.css';
MathfieldElement.fontsDirectory = "/node_modules/mathlive/dist/fonts";
import { useNavigate, useLocation } from 'react-router-dom';
import QuestionCard from './Card';
import QuizSection from './QuizSection';
import { SpacingControl } from './QuizUI';
import { BsArrowLeft } from "react-icons/bs";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';


// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

const QCards = ({ title, setTitle, questions, setQuestions, spacings, setSpacings, courseId, quizId, onGraph, selectedUnit, onUnitChange, desmosCalculatorRef, onNavigate, onQuizDataLoaded }) => {
  // ----------------------------------------------------------------
  // State Management
  // ----------------------------------------------------------------

  // Parameters for fetching AI-generated questions (e.g., count, difficulty).
  const [questionParams, setQuestionParams] = useState(null);
  // State for the reporting modal.
  const [reportedQuestionId, setReportedQuestionId] = useState(null);
  const [reportReason, setReportReason] = useState('');
  const [otherText, setOtherText] = useState('');
  // User's role for this quiz (owner or collaborator), determines permissions.

  const [userRole, setUserRole] = useState('owner');
  // List of units available in the course.
  const [courseUnits, setCourseUnits] = useState(['Other']);
  // Tracks which question sections (MC, NR, WR) are expanded.
  const [expandedSections, setExpandedSections] = useState(['MC', 'NR', 'WR']);
  // State to trigger scrolling to a specific question ID.
  const [scrollToId, setScrollToId] = useState(null);

  // React Router hooks for navigation and location state.
  const navigate = useNavigate();
  const location = useLocation();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const lockXAxis = ({transform}) => {
    return {...transform, x: 0};
  };

  function handleDragEnd(event) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
        setQuestions((questions) => {
            const oldIndex = questions.findIndex((q) => q._id === active.id);
            const newIndex = questions.findIndex((q) => q._id === over.id);

            if (oldIndex === -1 || newIndex === -1) {
                return questions;
            }

            const activeQuestion = questions[oldIndex];
            const overQuestion = questions[newIndex];

            const activeIsMC = activeQuestion.choices?.length > 0;
            const overIsMC = overQuestion.choices?.length > 0;

            if (activeIsMC !== overIsMC) {
                return questions;
            }

            return arrayMove(questions, oldIndex, newIndex);
        });
    }
  }

  // ----------------------------------------------------------------
  // Refs
  // ----------------------------------------------------------------

  // A ref to hold DOM elements for each question card, used for scrolling.
  const questionRefs = useRef({});

  // ----------------------------------------------------------------
  // Effects
  // ----------------------------------------------------------------

  /**
   * Effect to smoothly scroll to a specific question card when `scrollToId` is set.
   * This is used after adding a new question to bring it into view.
   */
  useEffect(() => {
    if (scrollToId && questionRefs.current[scrollToId]) {
      questionRefs.current[scrollToId].scrollIntoView({ behavior: 'smooth', block: 'center' });
      setScrollToId(null); // Reset after scrolling.
    }
  }, [scrollToId]);

  /**
   * Effect to fetch and load quiz data when editing an existing quiz (`quizId` is present).
   * It also resets the state when creating a new quiz.
   */
  useEffect(() => {
    const fetchQuiz = async () => {
      if (quizId) {
        try {
          const token = localStorage.getItem('token');
          const response = await axios.get(
            `${import.meta.env.VITE_API_BASE_URL}/courses/${courseId}/quizzes/${quizId}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const quizData = response.data;
          const processedQuestions = quizData.questions.map(q => ({
            ...q,
            // Normalize question type from backend or legacy field
            type: q.type || (q.questionType === 'NR' ? 'NR' : (q.choices?.length > 0 ? 'MC' : 'WR')),
            answerIndex: q.answerIndex ?? q.choices?.indexOf(q.answer) ?? -1
          }));
          
          setTitle(quizData.title);
          setQuestions(processedQuestions);
          onUnitChange(quizData.unit || 'Other');
          setUserRole(quizData.userRole || 'owner');
          
          // Notify parent that quiz data has been loaded with the actual data
          if (onQuizDataLoaded) {
            setTimeout(() => onQuizDataLoaded({
              title: quizData.title,
              pdfSettings: quizData.pdfSettings || {},
              questions: processedQuestions,
              spacings: {},
              selectedUnit: quizData.unit || 'Other'
            }), 100);
          }
        } catch (error) {
          console.error('Error loading quiz:', error);
        }
      } else {
        // Clear state for a new quiz.
        setTitle('');
        setQuestions([]);
        setSpacings({});
        onUnitChange('Other');
        setUserRole('owner');
        
        // For new quizzes, initialize saved state immediately
        if (onQuizDataLoaded) {
          setTimeout(() => onQuizDataLoaded({
            title: '',
            pdfSettings: {},
            questions: [],
            spacings: {},
            selectedUnit: 'Other'
          }), 100);
        }
      }
    };
    fetchQuiz();
  }, [quizId, courseId]);

  /**
   * Effect to fetch course details, specifically the list of units, for the unit selector dropdown.
   */
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        const units = data.units || [];
        setCourseUnits([...units, 'Other']);
        if (!quizId) {
          onUnitChange('Other');
        }
      } catch (error) {
        console.error('Error fetching course:', error);
      }
    };
    fetchCourse();
  }, [courseId]);

  // ----------------------------------------------------------------
  // Spacing Handlers
  // ----------------------------------------------------------------

  const handleAddSpacing = (questionId) => {
    setSpacings(prev => ({ ...prev, [questionId]: { lines: 1, id: questionId } }));
  };

  const handleSpacingChange = (questionId, newLines) => {
    setSpacings(prev => ({ ...prev, [questionId]: { ...prev[questionId], lines: newLines } }));
  };

  const handleRemoveSpacing = (questionId) => {
    setSpacings(prev => {
      const newSpacings = { ...prev };
      delete newSpacings[questionId];
      return newSpacings;
    });
  };

  const handleQuestionUpdate = (updatedQ, index) => {
    setQuestions(prev =>
      prev.map((q, idx) => (idx === index ? { ...q, ...updatedQ, _id: q._id } : q))
    );
  };

  const handleShuffle = async (questionId) => {
    try {
      const questionIndex = questions.findIndex(q => q._id === questionId);
      if (questionIndex === -1) return;

      const excludeIds = questions.filter(q => q._id !== questionId).map(q => q.originalQuestion || q._id);
      const isMultipleChoice = questions[questionIndex].choices?.length > 0;

      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/questions`, {
        multipleChoiceCount: isMultipleChoice ? 1 : 0,
        writtenResponseCount: isMultipleChoice ? 0 : 1,
        exclude: excludeIds
      });

      if (response.data?.length) {
        setQuestions(prev => {
          const newQuestions = [...prev];
          newQuestions[questionIndex] = response.data[0];
          return newQuestions;
        });
      }
    } catch (error) {
      console.error('Error shuffling question:', error);
    }
  };

  // ----------------------------------------------------------------
  // Quiz Action Handlers
  // ----------------------------------------------------------------

  /**
   * Adds a new, blank question to the appropriate section (MC, WR, or NR).
   */
  const handleAddBlank = (sectionType) => {
    const isMC = sectionType === 'Multiple Choice';
    const isNR = sectionType === 'Numerical Response';
    
    const newQuestion = {
      question: "New Question",
      answer: isMC ? "" : (isNR ? "1234" : "Enter your answer here"),
      choices: isMC ? ["Option 1", "Option 2", "Option 3", "Option 4"] : [],
      answerIndex: isMC ? 0 : null,
      type: isMC ? 'MC' : (isNR ? 'NR' : 'WR'),
      steps: 1, grade: 10, level: 1, subject: "Mathematics", chapter: "General", flags: [],
      _id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    let insertIndex = questions.length;
    if (isMC) {
      const lastMcIndex = questions.reduce((acc, q, index) => q.type === 'MC' ? index : acc, -1);
      insertIndex = lastMcIndex + 1;
    } else if (isNR) {
      // Insert NR questions after both MC and WR (at the end)
      insertIndex = questions.length;
    }

    setQuestions(prev => [...prev.slice(0, insertIndex), newQuestion, ...prev.slice(insertIndex)]);
    setScrollToId(newQuestion._id);
  };

  // ----------------------------------------------------------------
  // Helper Functions
  // ----------------------------------------------------------------

  const handleGraph = (equations) => {
    console.log('Received equations from API:', equations);
    
    if (equations && equations.length > 0) {
      // Send the equations directly to parent component
      if (typeof onGraph === 'function') {
        onGraph(equations);
      }
    } else {
      console.log('No equations received from API');
    }
  };
  

  /**
   * Groups questions into 'MC' (Multiple Choice), 'WR' (Written Response), and 'NR' (Numerical Response) types.
   */
  const groupQuestionsByType = () => {
    return questions.reduce((acc, question) => {
      const resolvedType = question.type || question.questionType || (question.choices?.length > 0 ? 'MC' : 'WR');
      const type = resolvedType === 'NR' ? 'NR' : (resolvedType === 'MC' ? 'MC' : 'WR');
      if (!acc[type]) acc[type] = [];
      acc[type].push(question);
      return acc;
    }, { MC: [], WR: [], NR: [] });
  };

  // ----------------------------------------------------------------
  // Render Logic
  // ----------------------------------------------------------------

  return (
    <div className="text-black h-screen flex flex-col bg-white relative">
      {/* Fixed header section with title, unit selector, and QParams */}
      <div className="flex flex-col bg-white">
        <div className="flex border-b-2 px-4">
          <div className="flex items-center w-full">
            <BsArrowLeft
              size={24}
              className="cursor-pointer text-gray-600 hover:text-[#9f76ff] transition-colors mr-2"
              onClick={() => {
                if (location.state?.fromShared) {
                  // Navigate back to shared quizzes
                  const targetPath = '/shared';
                  if (onNavigate) {
                    onNavigate(targetPath);
                  } else {
                    navigate(targetPath);
                  }
                } else {
                  // Navigate back to course with unit parameter
                  const targetPath = `/courses/${courseId}?unit=${encodeURIComponent(selectedUnit)}`;
                  if (onNavigate) {
                    onNavigate(targetPath);
                  } else {
                    navigate(targetPath);
                  }
                }
              }}
            />
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-2 font-helvetica text-xl h-14 transform outline-none flex-grow"
            />
            <select
              value={selectedUnit}
              onChange={(e) => onUnitChange(e.target.value)}
              className="appearance-none text-md h-10 font-helvetica outline-none mr-48"
              disabled={userRole === 'collaborator'}
            >
              {courseUnits.map(unit => (<option key={unit} value={unit}>{unit}</option>))}
            </select>
          </div>
        </div>
        <div className="flex items-center mt-3 mb-1">
        </div>
      </div>

      {/* Scrollable questions area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden pb-4 scrollbar-track-transparent scrollbar-thin scrollbar-thumb-slate-900">
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        >
          {(() => {
            const groupedQuestions = groupQuestionsByType();
            const mcCount = groupedQuestions.MC?.length || 0;

            return (
              <div className="w-full px-4">
                {['MC', 'NR', 'WR'].map((type) => {
                  const sectionQuestions = groupedQuestions[type] || [];
                  const getSectionTitle = (type) => {
                    switch(type) {
                      case 'MC': return 'Multiple Choice';
                      case 'WR': return 'Written Response';
                      case 'NR': return 'Numerical Response';
                      default: return type;
                    }
                  };
                  return (
                      <QuizSection
                          key={type}
                          title={getSectionTitle(type)}
                          count={sectionQuestions.length}
                          expanded={expandedSections.includes(type)}
                          onToggle={() => setExpandedSections(prev => 
                          prev.includes(type)
                              ? prev.filter(t => t !== type)
                              : [...prev, type]
                          )}

                          onAddBlank={() => handleAddBlank(getSectionTitle(type))}
                      >
                      <SortableContext
                          items={sectionQuestions.map(q => q._id)}
                          strategy={verticalListSortingStrategy}
                      >
                                                 <ul className="flex flex-col items-center ">
                           {sectionQuestions.map((q) => (
                             <QuestionCard
                               key={q._id}
                               question={q}
                               index={questions.findIndex(ques => ques._id === q._id)}
                               onDelete={() =>
                                 setQuestions((prev) => prev.filter((item) => item._id !== q._id))
                               }
                               onUpdate={(updatedQ) => handleQuestionUpdate(updatedQ, questions.findIndex(ques => ques._id === q._id))}
                               onGraph={handleGraph}
                               desmosCalculatorRef={desmosCalculatorRef}
                               isDraggable={true}
                               spacing={spacings[q._id]}
                               onAddSpacing={handleAddSpacing}
                               onSpacingChange={handleSpacingChange}
                               onRemoveSpacing={handleRemoveSpacing}
                               questionRef={el => { if (el) questionRefs.current[q._id] = el; }}
                             />
                           ))}
                         </ul>
                      </SortableContext>
                    </QuizSection>
                  );
                })}
              </div>
            );
          })()}
        </DndContext>
      </div>
    </div>
  );
}

export default QCards;