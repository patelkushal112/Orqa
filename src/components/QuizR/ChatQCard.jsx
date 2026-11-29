// src/components/QuizR/ChatQCard.jsx

/**
 * @file ChatQCard.jsx
 * @description This component renders a read-only question card, designed for displaying questions generated from a chat interface. It allows users to view a question with its choices and add it to a quiz.
 * @highlight Displays a single, non-editable question card and provides a button to add it to the active quiz.
 *
 * @param {object} props - The properties passed to the component.
 * @param {object} props.question - The question object. It should contain the question text, an array of choices, and the index of the correct answer.
 * @param {function} props.onAddToQuiz - A callback function that is triggered when the "Add to Quiz" button is clicked. It passes the question object as an argument.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React from 'react';
import HybridField from '../Utilities/HybridField';

// ----------------------------------------------------------------
// Helper Functions
// ----------------------------------------------------------------

/**
 * Processes question text to handle escaped newlines while preserving table serialization format
 * @param {string} text - The raw text from the database
 * @returns {string} - Processed text with proper newline handling
 */
const processQuestionText = (text) => {
  if (!text) return '';
  
  // Split the text by table markers to process each part separately
  // Use a more robust regex to capture the entire table block including nested brackets
  const parts = text.split(/(\[\[TABLE:.*?\]\])/s);
  
  return parts.map((part, index) => {
    // If this part is a table serialization, leave it completely untouched
    if (part.startsWith('[[TABLE:') && part.endsWith(']]')) {
      return part;
    }
    // Otherwise, process escaped newlines normally
    return part.replace(/\\n/g, '\n');
  }).join('');
};

// ================================================================
// ChatQCard Component
// ================================================================

const ChatQCard = React.memo(({ question, onAddToQuiz }) => {
    return (
        // Main list item container for the question card with styling for layout and hover effects.
        <li className="question-card flex flex-col items-start p-4 bg-white shadow-md border-2 border-transparent rounded-3xl transition duration-500 transform relative">
            
            {/* Container for the question text, displayed in a read-only HybridField. */}
            <div className="question-editor" style={{
                backgroundColor: 'transparent',
                color: '#000000',
                borderRadius: '5px',
                padding: '0px',
                width: '100%',
                whiteSpace: 'pre-wrap',
            }}>
                {/* The HybridField component renders the question text, handling LaTeX and Markdown formatting. */}
                <HybridField
                    value={question.question ? processQuestionText(question.question) : ''}
                    readOnly={true}
                />
            </div>

            {/* Renders the list of answer choices for the question. */}
            {question.choices?.map((choice, idx) => (
                <div key={`${question._id}-choice-${idx}-${choice}`} className="choice-editor" style={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    margin: '0px 0',
                    position: 'relative',
                }}>
                    {/* Label for the choice option (e.g., A, B, C). */}
                    <label className="font-helvetica font-semibold text-xs" style={{
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '24px',
                        height: '24px',
                        // Dynamically style the label to highlight the correct answer.
                        borderRadius: '8px',
                        backgroundColor: idx === question.answerIndex ? '#009c41' : 'transparent',
                        color: idx === question.answerIndex ? 'white' : 'black',
                        border: idx === question.answerIndex ? 'none' : '1px solid #ccc',
                        marginRight: '8px',
                        transition: 'all 0.2s ease',
                    }}
                    >
                        {/* Converts the index to a corresponding letter (0 -> A, 1 -> B, etc.). */}
                        {String.fromCharCode(97 + idx).toUpperCase()}
                    </label>

                    {/* Container for the choice text, displayed in a read-only HybridField. */}
                    <div style={{
                        backgroundColor: 'transparent',
                        color: '#000000',
                        borderRadius: '5px',
                        padding: '0px',
                        width: '100%',
                        overflow: 'hidden',
                        whiteSpace: 'pre-wrap',
                    }}>
                        {/* The HybridField renders the choice text. */}
                        <HybridField
                            value={choice ? processQuestionText(choice) : ''}
                            readOnly={true}
                        />
                    </div>
                </div>
            ))}

            {/* This block appears to be a placeholder for a feature that is not fully implemented. */}
            {/* It creates an invisible clickable area if there are choices available. */}
            {question.choices.length > 0 && (
                <div
                    className={`flex items-left justify-left transition pl-1 ${question.choices.length >= 8
                            ? 'cursor-not-allowed opacity-50'
                            // The area is invisible by default and appears on hover, but contains no content.
                            : 'cursor-pointer opacity-0 hover:opacity-100'
                        }`}
                    style={{ width: '100%' }}
                    onClick={() => {
                        // The onClick handler prevents action if there are 8 or more choices.
                        if (question.choices.length >= 8) return; 
                    }}
                >
                </div>
            )}

            {/* Button to add the current question to the quiz. */}
            <div className="w-full flex justify-center mt-2">
                <button
                    onClick={() => onAddToQuiz && onAddToQuiz(question)}
                    className="px-4 py-2 font-helvetica text-xs text-slate-600 bg-slate-100 hover:bg-slate-300 rounded-xl transition-colors duration-300 flex items-center gap-2"
                >
                    Add to Quiz
                </button>
            </div>
        </li>
    );
}, (prevProps, nextProps) => {
    // Custom comparison function to prevent unnecessary re-renders
    return (
        prevProps.question._id === nextProps.question._id &&
        prevProps.question.question === nextProps.question.question &&
        JSON.stringify(prevProps.question.choices) === JSON.stringify(nextProps.question.choices) &&
        prevProps.question.answerIndex === nextProps.question.answerIndex &&
        prevProps.onAddToQuiz === nextProps.onAddToQuiz
    );
});

export default ChatQCard;
