// src/components/QuizL/Card.jsx

/**
 * @file Card.jsx
 * @description Renders an individual question card for the quiz builder.
 * @highlight This component encapsulates all the functionality for a single question, including editing, managing choices, and actions like graphing or deleting.
 *
 * This component features:
 * - An editable field for the question text.
 * - A list of editable answer choices.
 * - Functionality to add, delete, and shuffle answer choices.
 * - The ability to mark one choice as the correct answer.
 * - Action buttons with tooltips for:
 *   - Plotting a graph from equations in the question text.
 *   - Shuffling the order of answer choices.
 *   - Deleting the entire question.
 *   - Flagging the question for review.
 *
 * @param {object} props - The properties passed to the component.
 * @param {object} props.question - The question object.
 * @param {number} props.index - The index of the question in the list.
 * @param {function} props.onShuffle - Callback to shuffle the question's choices.
 * @param {function} props.onDelete - Callback to delete the question.
 * @param {function} props.onReport - Callback to flag the question.
 * @param {function} props.onUpdate - Callback to update the question's data.
 * @param {function} props.onGraph - Callback to send equations to the graphing component.
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useState } from 'react';
import { BsShuffle, BsTrash, BsFlag, BsGraphUp } from "react-icons/bs";
import HybridField from '../Utilities/HybridField';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SpacingControl } from './QuizUI';
import NumericalResponseCard from './NumericalResponseCard';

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

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

const QuestionCard = ({ 
  question, 
  index, 
  onShuffle, 
  onDelete, 
  onReport, 
  onUpdate, 
  onGraph,
  desmosCalculatorRef,
  // New props for drag-and-drop and spacing
  isDraggable = false,
  spacing,
  onAddSpacing,
  onSpacingChange,
  onRemoveSpacing,
  questionRef
}) => {
  // Check if this is a numerical response question
  const isNumericalResponse = question.type === 'NR';
  
  // If it's a numerical response question, render the specialized component
  if (isNumericalResponse) {
    return (
      <NumericalResponseCard
        question={question}
        index={index}
        onDelete={onDelete}
        onReport={onReport}
        onUpdate={onUpdate}
        onGraph={onGraph}
        desmosCalculatorRef={desmosCalculatorRef}
        isDraggable={isDraggable}
        spacing={spacing}
        onAddSpacing={onAddSpacing}
        onSpacingChange={onSpacingChange}
        onRemoveSpacing={onRemoveSpacing}
        questionRef={questionRef}
      />
    );
  }

  // State to track which answer choice is currently being hovered over, to show the delete icon.
  const [hoveredChoiceIndex, setHoveredChoiceIndex] = useState(null);

  // Drag-and-drop functionality
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ 
    id: question._id,
    disabled: !isDraggable
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  /**
   * Handles the click event for the "Plot Graph" button.
   * It sends the question text to the backend to extract mathematical equations
   * and then passes them to the parent component to be graphed.
   */
  const handleGraphClick = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/graph`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ question: question.question }),
      });

      const data = await response.json();

      if (response.ok && data.equations) {
        onGraph(data.equations); // Pass the extracted equations to the parent.
      } else {
        console.error('Failed to fetch equations:', data.error);
      }
    } catch (error) {
      console.error('Error sending graph request:', error);
    }
  };

  if (isDraggable) {
    return (
      <li
        ref={setNodeRef}
        style={style}
        {...attributes}
        className="w-full max-w-[1000px] flex flex-col justify-center items-center"
      >
        <div
          className="w-full flex flex-col justify-center items-center"
          ref={questionRef}
          style={{ cursor: 'default' }}
          {...listeners}
        >
          <div className="w-full font-helvetica question-card flex flex-col items-start p-4 bg-white shadow-md border-2 border-transparent hover:border-slate-900 rounded-3xl transition duration-500 transform relative">
      <label className="mb-2 text-black text-md">
        Question {index + 1}:
      </label>

      {/* Action buttons for the question card (Plot, Delete) */}
      <div className="absolute top-3 right-3 flex gap-2">
        
        {/* Plot Graph Button and Tooltip */}
        <div className='relative group inline-block'>
          <button className="text-gray-500 hover:text-blue-600" onClick={handleGraphClick}>
            <BsGraphUp size={20} />
          </button>
          <div className="absolute -bottom-8 transform -translate-x-1 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
            Plot Graph
          </div>
        </div>

    

        {/* Delete Question Button and Tooltip */}
        <div className='relative group inline-block'>
          <button 
            className="text-gray-500 hover:text-red-600" 
            onClick={onDelete}
          >
            <BsTrash size={20} />
          </button>
          <div className="absolute -bottom-8 transform -translate-x-1/3 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
            Remove Question
          </div>
        </div>
      </div>

      {/* Editable field for the question text */}
      <div className="question-editor" style={{ width: '100%', whiteSpace: 'pre-wrap' }}>
        <HybridField
          value={question.question ? processQuestionText(question.question) : ''}
          onChange={(updatedText) => onUpdate({ ...question, question: updatedText })}
          desmosCalculatorRef={desmosCalculatorRef}
        />
      </div>

      {/* Renders the list of answer choices */}
      {question.choices?.map((choice, idx) => (
        <div
          key={`${question._id}-choice-${idx}`}
          className="choice-editor"
          style={{ display: 'flex', alignItems: 'center', width: '100%', margin: '0px 0', position: 'relative' }}
          onMouseEnter={() => setHoveredChoiceIndex(idx)}
          onMouseLeave={() => setHoveredChoiceIndex(null)}
        >
          {/* Clickable label (A, B, C...) to mark the correct answer */}
          <label
            className="font-semibold text-xs"
            style={{
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '8px',
              backgroundColor: idx === question.answerIndex ? '#009c41' : 'transparent',
              color: idx === question.answerIndex ? 'white' : 'black',
              border: idx === question.answerIndex ? 'none' : '1px solid #ccc',
              marginRight: '8px',
              transition: 'all 0.2s ease',
            }}
            onClick={() => onUpdate({ ...question, answerIndex: idx })}
            onMouseEnter={(e) => { if (idx !== question.answerIndex) e.currentTarget.style.backgroundColor = 'rgba(0, 156, 65, 0.2)'; }}
            onMouseLeave={(e) => { if (idx !== question.answerIndex) e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            {String.fromCharCode(97 + idx).toUpperCase()}
          </label>

          {/* Editable field for the choice text */}
          <div style={{ width: '100%', whiteSpace: 'pre-wrap' }}>
            <HybridField
              value={choice ? processQuestionText(choice) : ''}
              onChange={(updatedText) => {
                const updatedChoices = [...question.choices];
                updatedChoices[idx] = updatedText;
                onUpdate({ ...question, choices: updatedChoices });
              }}
              desmosCalculatorRef={desmosCalculatorRef}
            />
          </div>

          {/* Delete choice button, visible on hover */}
          <button
            className="text-gray-400 hover:text-red-600"
            style={{
              opacity: hoveredChoiceIndex === idx ? 1 : 0,
              transition: 'opacity 0.2s ease',
              marginLeft: '8px',
              flexShrink: 0,
              cursor: question.choices.length > 2 ? 'pointer' : 'not-allowed',
            }}
            onClick={() => {
              if (question.choices.length <= 2) return; // Minimum 2 choices
              const updatedChoices = question.choices.filter((_, i) => i !== idx);
              const newAnswerIndex = question.answerIndex >= idx ? Math.max(0, question.answerIndex - 1) : question.answerIndex;
              onUpdate({ ...question, choices: updatedChoices, answerIndex: newAnswerIndex });
            }}
          >
            <BsTrash size={20} />
          </button>
        </div>
      ))}

      {/* "Add Option" button for multiple-choice questions */}
      {question.choices.length > 0 && (
        <div
          className={`flex items-left justify-left transition pl-1 ${question.choices.length >= 8 ? 'cursor-not-allowed opacity-50' : 'cursor-pointer opacity-0 hover:opacity-100'}`}
          style={{ width: '100%' }}
          onClick={() => {
            if (question.choices.length >= 8) return; // Maximum 8 options
            const updatedChoices = [...question.choices, "New Option"];
            onUpdate({ ...question, choices: updatedChoices });
          }}
        >
          {question.choices.length < 8 && (<span className="text-xs text-gray-500 ml-2">+ Add Option</span>)}
        </div>
      )}
          </div>
          <div className="py-2">
            {spacing ? (
              <SpacingControl
                lines={spacing.lines}
                onLinesChange={(newLines) => onSpacingChange(question._id, newLines)}
                onRemove={() => onRemoveSpacing(question._id)}
              />
            ) : (
              <div
                className="flex items-center justify-center cursor-pointer text-xs text-white opacity-50 hover:text-gray-400 transition"
                onClick={() => onAddSpacing(question._id)}
              >
                + Add Spacing
              </div>
            )}
          </div>
        </div>
      </li>
    );
  }

  return (
    <div className="w-full font-helvetica question-card flex flex-col items-start p-4 bg-white shadow-md border-2 border-transparent hover:border-slate-900 rounded-3xl transition duration-500 transform relative">
      <label className="mb-2 text-black text-md">
        Question {index + 1}:
      </label>

      {/* Action buttons for the question card (Plot, Delete) */}
      <div className="absolute top-3 right-3 flex gap-2">
        
        {/* Plot Graph Button and Tooltip */}
        <div className='relative group inline-block'>
          <button className="text-gray-500 hover:text-blue-600" onClick={handleGraphClick}>
            <BsGraphUp size={20} />
          </button>
          <div className="absolute -bottom-8 transform -translate-x-1 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
            Plot Graph
          </div>
        </div>

    

        {/* Delete Question Button and Tooltip */}
        <div className='relative group inline-block'>
          <button 
            className="text-gray-500 hover:text-red-600" 
            onClick={onDelete}
          >
            <BsTrash size={20} />
          </button>
          <div className="absolute -bottom-8 transform -translate-x-1/3 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
            Remove Question
          </div>
        </div>
      </div>

      {/* Editable field for the question text */}
      <div className="question-editor" style={{ width: '100%', whiteSpace: 'pre-wrap' }}>
        <HybridField
          value={question.question ? processQuestionText(question.question) : ''}
          onChange={(updatedText) => onUpdate({ ...question, question: updatedText })}
          desmosCalculatorRef={desmosCalculatorRef}
        />
      </div>

      {/* Renders the list of answer choices */}
      {question.choices?.map((choice, idx) => (
        <div
          key={`${question._id}-choice-${idx}`}
          className="choice-editor"
          style={{ display: 'flex', alignItems: 'center', width: '100%', margin: '0px 0', position: 'relative' }}
          onMouseEnter={() => setHoveredChoiceIndex(idx)}
          onMouseLeave={() => setHoveredChoiceIndex(null)}
        >
          {/* Clickable label (A, B, C...) to mark the correct answer */}
          <label
            className="font-semibold text-xs"
            style={{
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '8px',
              backgroundColor: idx === question.answerIndex ? '#009c41' : 'transparent',
              color: idx === question.answerIndex ? 'white' : 'black',
              border: idx === question.answerIndex ? 'none' : '1px solid #ccc',
              marginRight: '8px',
              transition: 'all 0.2s ease',
            }}
            onClick={() => onUpdate({ ...question, answerIndex: idx })}
            onMouseEnter={(e) => { if (idx !== question.answerIndex) e.currentTarget.style.backgroundColor = 'rgba(0, 156, 65, 0.2)'; }}
            onMouseLeave={(e) => { if (idx !== question.answerIndex) e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            {String.fromCharCode(97 + idx).toUpperCase()}
          </label>

          {/* Editable field for the choice text */}
          <div style={{ width: '100%', whiteSpace: 'pre-wrap' }}>
            <HybridField
              value={choice ? processQuestionText(choice) : ''}
              onChange={(updatedText) => {
                const updatedChoices = [...question.choices];
                updatedChoices[idx] = updatedText;
                onUpdate({ ...question, choices: updatedChoices });
              }}
              desmosCalculatorRef={desmosCalculatorRef}
            />
          </div>

          {/* Delete choice button, visible on hover */}
          <button
            className="text-gray-400 hover:text-red-600"
            style={{
              opacity: hoveredChoiceIndex === idx ? 1 : 0,
              transition: 'opacity 0.2s ease',
              marginLeft: '8px',
              flexShrink: 0,
              cursor: question.choices.length > 2 ? 'pointer' : 'not-allowed',
            }}
            onClick={() => {
              if (question.choices.length <= 2) return; // Minimum 2 choices
              const updatedChoices = question.choices.filter((_, i) => i !== idx);
              const newAnswerIndex = question.answerIndex >= idx ? Math.max(0, question.answerIndex - 1) : question.answerIndex;
              onUpdate({ ...question, choices: updatedChoices, answerIndex: newAnswerIndex });
            }}
          >
            <BsTrash size={20} />
          </button>
        </div>
      ))}

      {/* "Add Option" button for multiple-choice questions */}
      {question.choices.length > 0 && (
        <div
          className={`flex items-left justify-left transition pl-1 ${question.choices.length >= 8 ? 'cursor-not-allowed opacity-50' : 'cursor-pointer opacity-0 hover:opacity-100'}`}
          style={{ width: '100%' }}
          onClick={() => {
            if (question.choices.length >= 8) return; // Maximum 8 options
            const updatedChoices = [...question.choices, "New Option"];
            onUpdate({ ...question, choices: updatedChoices });
          }}
        >
          {question.choices.length < 8 && (<span className="text-xs text-gray-500 ml-2">+ Add Option</span>)}
        </div>
      )}
    </div>
  );
}

export default QuestionCard;
