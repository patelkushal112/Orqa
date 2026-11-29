// src/components/MainPages/GradingPage.jsx

/**
 * @file GradingPage.jsx
 * @description This component provides an interface for the auto-grading functionality.
 * @highlight This page allows users to upload a submission file (PDF) and receive an automatically graded version with color-coded feedback.
 *
 * This component features:
 * - A two-panel layout:
 *   - The left panel contains the file upload interface and the "Grade Assignment" button.
 *   - The right panel displays the grading results, including a loading state, error messages, and the final graded content.
 * - File validation for type (PDF) and size.
 * - API integration to send the file for grading and receive the results.
 * - Rendering of graded content using `ReactMarkdown` with support for LaTeX (KaTeX).
 * - A color legend to explain the meaning of the highlights (green for correct, yellow for partial credit, red for incorrect).
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useState } from 'react';
import axios from 'axios';
import { useParams, useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import 'katex/dist/katex.min.css';
import ExpandableSidebar from '../Sidebars/ExpandableSidebar';

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

const GradingPage = () => {
  // ----------------------------------------------------------------
  // State Management
  // ----------------------------------------------------------------

  const [submissionFile, setSubmissionFile] = useState(null);
  const [gradedFile, setGradedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { courseId } = useParams();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const quizId = searchParams.get('quizId');

  // ----------------------------------------------------------------
  // Event Handlers
  // ----------------------------------------------------------------

  /**
   * Handles the file input change event.
   * Updates the state with the selected file and clears any previous results or errors.
   * @param {Event} e - The file input change event.
   */
  const handleSubmissionFileChange = (e) => {
    setSubmissionFile(e.target.files[0]);
    setError(null);
    setGradedFile(null); // Clear previous results
  };

  /**
   * Handles the grading process.
   * Sends the selected file to the backend for grading and updates the state with the result.
   */
  const handleGrade = async () => {
    if (!submissionFile) {
      setError('Please select a submission file.');
      return;
    }

    if (!quizId) {
      setError('No quiz selected. Please go back to Grading Center and choose a quiz.');
      return;
    }

    setLoading(true);
    setError(null);
    setGradedFile(null);

    const formData = new FormData();
    formData.append('file', submissionFile);
    formData.append('quizId', quizId);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/courses/${courseId}/graded-files`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      setGradedFile(res.data);
    } catch (err) {
      setError('Error grading file.');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------------
  // Content Preparation and Rendering
  // ----------------------------------------------------------------

  /**
   * Prepares the content for display by selecting the appropriate text (graded or OCR)
   * and replacing LaTeX color commands with hex codes for KaTeX rendering.
   * @returns {string} The processed content string.
   */
  const getDisplayContent = () => {
    if (!gradedFile) return '';

    let content = gradedFile.hasGrading && gradedFile.gradedContent
      ? gradedFile.gradedContent
      : gradedFile.ocrText || 'No content available';

    const tryParseJson = (text) => {
      try {
        // The AI might return a JSON string, a regular string, or an object.
        return typeof text === 'string' ? JSON.parse(text) : text;
      } catch (e) {
        return text; // If parsing fails, it's not JSON, return original text.
      }
    };

    const jsonToMarkdown = (items) => {
      // Handle cases where the AI might return a single object instead of an array
      if (!Array.isArray(items)) {
        items = [items];
      }
      
      const lines = [];
      items.forEach((it, idx) => {
        if (it?.question) {
          lines.push(`### Question ${idx + 1}: ${it.question}`);
        }
        
        const createHighlights = (parts, className) => {
          if (!Array.isArray(parts) || parts.length === 0) return [];
          // Wrap each part in a styled span. This is robust and allows markdown/LaTeX inside.
          return parts.map(p => `<span class="${className}">${p}</span>`);
        };

        const correct = createHighlights(it.correct_parts, 'bg-green-100 p-1 rounded inline-block mx-1');
        const partial = createHighlights(it.partial_parts, 'bg-yellow-100 p-1 rounded inline-block mx-1');
        const incorrect = createHighlights(it.incorrect_parts, 'bg-red-100 p-1 rounded inline-block mx-1');
        
        const answerHtml = [...correct, ...partial, ...incorrect].join(' ');
        
        if (answerHtml) {
          lines.push(answerHtml);
        }
        
        if (it?.ans_analysis) {
          lines.push(`\n**Analysis:**\n${it.ans_analysis}`);
        }
        
        if (idx < items.length - 1) {
          lines.push('\n---\n');
        }
      });
      return lines.join('\n');
    };
    
    const parsedContent = tryParseJson(content);
    
    if (typeof parsedContent === 'object' && parsedContent !== null) {
      return jsonToMarkdown(parsedContent);
    }
    
    // Fallback for plain text, ensuring math environments are properly wrapped.
    const wrapEnv = (text) =>
      String(text).replace(/\\begin\{(aligned|align|equation|array)\}([\s\S]*?)\\end\{\1\}/g, (m) => `$$\n${m}\n$$`)
          .replace(/\\\[([\s\S]*?)\\\]/g, (m, body) => `$$\n${body}\n$$`);

    return wrapEnv(content);
  };

  /**
   * Custom components for `ReactMarkdown` to apply specific styling.
   */
  const customComponents = {
    p: ({ node, children, ...props }) => <p className="mb-4" {...props}>{children}</p>,
  };

  // ----------------------------------------------------------------
  // Component Render
  // ----------------------------------------------------------------

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white">
      <ExpandableSidebar />
      
      {/* Main Content - Two Panel Layout */}
      <div className="ml-[60px] flex h-screen">
        
        {/* Left Panel: File Upload */}
        <div className="w-1/4 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-8 flex-1 overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Auto-Grader</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="submission-file">
                  Upload Submission
                </label>
                <input
                  id="submission-file"
                  type="file"
                  accept="application/pdf"
                  onChange={handleSubmissionFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
                />
                <p className="text-gray-400 text-sm mt-1">PDF files only, up to 10MB</p>
              </div>
              <button
                onClick={handleGrade}
                disabled={loading || !submissionFile}
                className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Grading...' : 'Grade Assignment'}
              </button>
              {error && (
                <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                  {error}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Grading Results */}
        <div className="w-3/4 bg-gray-50 flex flex-col">
          <div className="flex-1 overflow-y-auto">
            <div className="p-8">
              {/* Loading State */}
              {loading && (
                <div className="flex items-center justify-center h-full min-h-[400px]">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Grading your submission...</p>
                  </div>
                </div>
              )}
              {/* Initial State */}
              {!gradedFile && !loading && (
                <div className="flex items-center justify-center h-full min-h-[400px]">
                  <div className="text-center text-gray-500">
                    <h3 className="text-xl font-semibold mb-2">Ready for Grading</h3>
                    <p>Upload a submission and click "Grade Assignment" to see the results here.</p>
                  </div>
                </div>
              )}
              {/* Graded File Display */}
              {gradedFile && !loading && (
                <div>
                  <h1 className="text-2xl font-bold mb-4 text-gray-800">{gradedFile.filename}</h1>
                  
                  {/* Grading Status Indicator */}
                  <div className="mb-4 p-3 rounded-lg">
                    {gradedFile.hasGrading ? (
                      <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-3">
                        <p className="font-medium">✓ Grading Complete</p>
                        <p className="text-sm">Your work has been automatically graded and highlighted.</p>
                      </div>
                    ) : (
                      <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-3">
                        <p className="font-medium">⚠ Grading Unavailable</p>
                        <p className="text-sm">
                          {gradedFile.gradingError 
                            ? `Grading failed: ${gradedFile.gradingError}` 
                            : 'Showing original OCR text without grading highlights.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Color Legend */}
                  {gradedFile.hasGrading && (
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                      <h3 className="font-semibold mb-2 text-gray-800">Color Legend:</h3>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-2"><span className="bg-green-200 px-2 py-1 rounded">Green</span><span>Correct</span></div>
                        <div className="flex items-center gap-2"><span className="bg-yellow-200 px-2 py-1 rounded">Yellow</span><span>Partial Credit</span></div>
                        <div className="flex items-center gap-2"><span className="bg-red-200 px-2 py-1 rounded">Red</span><span>Incorrect</span></div>
                      </div>
                    </div>
                  )}

                  {/* Graded Content Display */}
                  <div className="prose lg:prose-xl max-w-none bg-white p-6 rounded-lg shadow-md break-words">
                    <ReactMarkdown
                      remarkPlugins={[remarkMath]}
                      rehypePlugins={[
                        rehypeRaw,
                        [rehypeKatex, { strict: false, throwOnError: false }]
                      ]}
                      components={customComponents}
                    >
                      {getDisplayContent()}
                    </ReactMarkdown>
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

export default GradingPage;
