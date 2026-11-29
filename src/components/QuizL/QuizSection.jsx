// src/components/QuizL/QuizSection.jsx

/**
 * @file QuizSection.jsx
 * @description A collapsible section component used to organize questions within the quiz builder.
 * @highlight This component acts as a container for grouping questions (e.g., by type), providing controls for visibility and for adding new questions.
 *
 * This component features:
 * - A clickable header that displays the section title (e.g., "Multiple Choice") and a count of the questions within it.
 * - Expand and collapse functionality to show or hide the questions in the section.
 * - Action buttons with tooltips in the header to:
 *   - Add a new AI-generated question to the section.
 *   - Add a new blank (manual) question to the section.
 * - An animated chevron icon to indicate the expanded/collapsed state.
 *
 * @param {object} props - The properties passed to the component.
 * @param {string} props.title - The title to be displayed in the section header.
 * @param {number} props.count - The number of items (questions) in the section.
 * @param {boolean} props.expanded - A boolean indicating whether the section is currently expanded.
 * @param {function} props.onToggle - The callback function to be executed when the section header is clicked.
 * @param {function} props.onAddAI - The callback function to add an AI-generated question.
 * @param {function} props.onAddBlank - The callback function to add a blank question.
 * @param {React.ReactNode} props.children - The content (typically a list of question cards) to be rendered inside the section when it is expanded.
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React from 'react';
import { BsMagic } from 'react-icons/bs';
import { AiOutlineFileAdd } from "react-icons/ai";

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

const QuizSection = ({ title, count, expanded, onToggle, onAddAI, onAddBlank, children }) => (
  <div className="space-y-3 font-helvetica">
    {/* Clickable header to toggle the section's visibility */}
    <div
      className="flex items-center border-b justify-between p-2 cursor-pointer transition-colors w-full"
      onClick={onToggle}
    >
      {/* Left side of the header: Title and question count */}
      <div className="flex items-center gap-2">
        <h3 className="text-lg sm:text-md text-slate-800">{title}</h3>
        <span className="px-2 py-1 text-xs font-medium bg-gray-200 text-slate-600 rounded-full">
          {count}
        </span>
      </div>

      {/* Right side of the header: Action buttons and toggle icon */}
      <div className="flex items-center gap-2">

        {/* Add Blank Question Button */}
        <div className="relative group inline-block">
          <button
            className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
            onClick={(e) => {
              e.stopPropagation(); // Prevent the toggle event from firing
              onAddBlank();
            }}
          >
            <AiOutlineFileAdd size={16} className="w-6 h-6 text-slate-600" />
          </button>
          <div className="absolute -bottom-8 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
            Add Blank Question
          </div>
        </div>

        {/* Expand/Collapse Chevron Icon */}
        <svg
          className={`w-5 h-5 text-slate-500 transform transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>

    {/* Collapsible content area */}
    {expanded && (
      <div className="space-y-3">
        {children}
      </div>
    )}
  </div>
);

export default QuizSection;
