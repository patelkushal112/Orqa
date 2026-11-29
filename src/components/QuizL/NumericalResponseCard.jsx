// src/components/QuizL/NumericalResponseCard.jsx

/**
 * @file NumericalResponseCard.jsx
 * @description Renders an individual numerical response question card for the quiz builder.
 * 
 * This component features:
 * - An editable field for the question text
 * - A numerical answer input (1-4 digits)
 * - Action buttons for plotting graphs, deleting, and flagging
 * - Visual indication that this is a numerical response question
 * 
 * @param {object} props - The properties passed to the component.
 * @param {object} props.question - The question object.
 * @param {number} props.index - The index of the question in the list.
 * @param {function} props.onDelete - Callback to delete the question.
 * @param {function} props.onReport - Callback to flag the question.
 * @param {function} props.onUpdate - Callback to update the question's data.
 * @param {function} props.onGraph - Callback to send equations to the graphing component.
 */

import React, { useState } from 'react';
import { BsTrash, BsFlag, BsGraphUp } from "react-icons/bs";
import HybridField from '../Utilities/HybridField';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SpacingControl } from './QuizUI';

const NumericalResponseCard = ({ 
  question, 
  index, 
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
        onGraph(data.equations);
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
            {/* Question header */}
            <label className="mb-2 text-black text-md">
              Question {index + 1}:
            </label>

            {/* Action buttons */}
            <div className="absolute top-3 right-3 flex gap-2">
              {/* Plot Graph Button */}
              <div className='relative group inline-block'>
                <button className="text-gray-500 hover:text-blue-600" onClick={handleGraphClick}>
                  <BsGraphUp size={20} />
                </button>
                <div className="absolute -bottom-8 transform -translate-x-1 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
                  Plot Graph
                </div>
              </div>

              {/* Delete Question Button */}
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

            {/* Question text editor */}
            <div className="question-editor" style={{ width: '100%', whiteSpace: 'pre-wrap' }}>
              <HybridField
                value={question.question ? question.question.replace(/\\n/g, '\n') : ''}
                onChange={(updatedText) => onUpdate({ ...question, question: updatedText })}
                desmosCalculatorRef={desmosCalculatorRef}
              />
            </div>

          </div>
          
          {/* Spacing control */}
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

  // Non-draggable version (for display purposes)
  return (
    <div className="w-full font-helvetica question-card flex flex-col items-start p-4 bg-white shadow-md border-2 border-transparent hover:border-slate-900 rounded-3xl transition duration-500 transform relative">
      {/* Question header */}
      <label className="mb-2 text-black text-md">
        Question {index + 1}:
      </label>

      {/* Action buttons */}
      <div className="absolute top-3 right-3 flex gap-2">
        {/* Plot Graph Button */}
        <div className='relative group inline-block'>
          <button className="text-gray-500 hover:text-blue-600" onClick={handleGraphClick}>
            <BsGraphUp size={20} />
          </button>
          <div className="absolute -bottom-8 transform -translate-x-1 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
            Plot Graph
          </div>
        </div>

        {/* Delete Question Button */}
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

      {/* Question text editor */}
      <div className="question-editor" style={{ width: '100%', whiteSpace: 'pre-wrap' }}>
        <HybridField
          value={question.question ? question.question.replace(/\\n/g, '\n') : ''}
          onChange={(updatedText) => onUpdate({ ...question, question: updatedText })}
          desmosCalculatorRef={desmosCalculatorRef}
        />
      </div>

    </div>
  );
};

export default NumericalResponseCard;