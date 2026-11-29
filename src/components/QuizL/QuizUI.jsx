// src/components/QuizL/QuizUI.jsx

/**
 * @file QuizUI.jsx
 * @description This file contains a collection of small, reusable UI components for the quiz editing interface.
 * @highlight Provides essential UI elements like add buttons, a reporting modal, and spacing controls to enhance the quiz builder's functionality.
 *
 * This file exports the following components:
 * - AddButtons: A pair of buttons for adding AI-generated or blank questions.
 * - ReportModal: A modal dialog for users to flag or report issues with a question.
 * - SpacingControl: A UI control for adding or adjusting vertical spacing between questions.
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useState, useEffect } from 'react';
import { BsTrash } from "react-icons/bs";
import { FaPlus, FaMinus } from "react-icons/fa";

// ================================================================
// SpacingControl Component
// ================================================================

/**
 * @description A control to adjust the number of blank lines for spacing below a question.
 * @param {object} props - The properties passed to the component.
 * @param {number} props.lines - The current number of spacing lines.
 * @param {function} props.onLinesChange - Callback to update the number of lines.
 * @param {function} props.onRemove - Callback to remove the spacing control entirely.
 */
export const SpacingControl = ({ lines, onLinesChange, onRemove }) => {
  // State for button click animations.
  const [clicked, setClicked] = useState(null);
  // Local state for the input field value to allow typing without updating parent on every keystroke.
  const [inputValue, setInputValue] = useState(lines);

  // Triggers a brief animation on the plus/minus buttons.
  const triggerAnimation = (type) => {
    setClicked(type);
    setTimeout(() => setClicked(null), 100);
  };

  // Effect to sync the local input value when the external `lines` prop changes.
  useEffect(() => {
    setInputValue(lines);
  }, [lines]);

  // Updates the local input state as the user types.
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  // When the input loses focus, validate and update the parent component's state.
  const handleInputBlur = () => {
    const numericValue = parseInt(inputValue, 10);
    // Ensure the value is a positive number, defaulting to 1 if not.
    onLinesChange(!numericValue || numericValue < 1 ? 1 : numericValue);
  };

  return (
    <div className="spacing-control flex items-center justify-center gap-2 py-2 text-xs text-gray-600">
      <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
        <div className="flex items-center gap-1">
          {/* Minus Button */}
          <button
            className={`p-1 rounded-full transition-all duration-200 ${clicked === 'subtract' ? 'bg-gray-400' : 'hover:bg-gray-200'}`}
            onClick={() => {
              triggerAnimation('subtract');
              onLinesChange(Math.max(1, lines - 1));
            }}
          >
            <FaMinus className='w-3 h-3' style={{ color: 'black' }} />
          </button>

          {/* Lines Input Field */}
          <input
            type="number"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            className="w-10 text-center text-sm bg-transparent rounded-md px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-slate-400"
          />

          {/* Plus Button */}
          <button
            className={`p-1 rounded-full transition-all duration-200 ${clicked === 'add' ? 'bg-gray-400' : 'hover:bg-gray-200'}`}
            onClick={() => {
              triggerAnimation('add');
              onLinesChange(lines + 1);
            }}
          >
            <FaPlus className='w-3 h-3' style={{ color: 'black' }} />
          </button>
        </div>

        {/* Remove Spacing Button */}
        <button
          className="ml-2 text-red-500 hover:text-red-700 transition-colors"
          onClick={onRemove}
        >
          <BsTrash size={14} />
        </button>
      </div>
    </div>
  );
};
