// src/components/Grading/GradedFileView.jsx

/**
 * @file GradedFileView.jsx
 * @description This component displays a single graded file, including its content,
 * grading status, and color-coded highlights for correctness. It fetches data based on
 * the course and file IDs from the URL parameters.
 *
 * @highlight This file is responsible for displaying the graded view of a user's submitted work.
 */

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import 'katex/dist/katex.min.css';

const GradedFileView = () => {
    // ----------------------------------------------------------------
    // State Management
    // ----------------------------------------------------------------

    const [gradedFile, setGradedFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { courseId, fileId } = useParams();

    // ----------------------------------------------------------------
    // Data Fetching
    // ----------------------------------------------------------------

    useEffect(() => {
        /**
         * Fetches the graded file data from the API as soon as the component mounts
         * or when courseId/fileId changes.
         */
        const fetchGradedFile = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`/api/courses/${courseId}/graded-files/${fileId}`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                });
                setGradedFile(res.data);
            } catch (err) {
                setError('Error fetching graded file data.');
                console.error('API Error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchGradedFile();
    }, [courseId, fileId]);

    // ----------------------------------------------------------------
    // Content Preparation
    // ----------------------------------------------------------------

    /**
     * Prepares the content for display. It returns the graded content if available,
     * otherwise falls back to the OCR text. It also converts LaTeX color
     * commands into hex codes that KaTeX can render.
     * @returns {string} The processed content string for rendering.
     */
    const getDisplayContent = () => {
        if (!gradedFile) return '';

        let content = gradedFile.hasGrading && gradedFile.gradedContent
            ? gradedFile.gradedContent
            : gradedFile.ocrText || 'No content available';

        const tryParseJson = (text) => {
            try {
                return typeof text === 'string' ? JSON.parse(text) : text;
            } catch (e) {
                return text;
            }
        };

        const jsonToMarkdown = (items) => {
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

        const wrapEnv = (text) =>
            String(text).replace(/\\begin\{(aligned|align|equation|array)\}([\s\S]*?)\\end\{\1\}/g, (m) => `$$\n${m}\n$$`)
                .replace(/\\\[([\s\S]*?)\\\]/g, (m, body) => `$$\n${body}\n$$`);

        return wrapEnv(content);
    };

    // ----------------------------------------------------------------
    // Custom Markdown Components
    // ----------------------------------------------------------------

    const customComponents = {
        p: ({ node, children, ...props }) => (
            <p className="mb-4" {...props}>{children}</p>
        )
    };

    // ----------------------------------------------------------------
    // Conditional Rendering for Loading and Error States
    // ----------------------------------------------------------------

    if (loading) return <div className="p-4">Loading...</div>;
    if (error) return <div className="p-4 text-red-500">{error}</div>;
    if (!gradedFile) return <div className="p-4">File not found.</div>;

    // ----------------------------------------------------------------
    // Main Component Render
    // ----------------------------------------------------------------

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold mb-4">{gradedFile.filename}</h1>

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

            {/* Legend for Color Coding */}
            {gradedFile.hasGrading && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold mb-2">Color Legend:</h3>
                    <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <span className="bg-green-200 px-2 py-1 rounded">Green</span>
                            <span>Correct</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="bg-yellow-200 px-2 py-1 rounded">Yellow</span>
                            <span>Partial Credit</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="bg-red-200 px-2 py-1 rounded">Red</span>
                            <span>Incorrect</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Content Display */}
            <div className="prose lg:prose-xl max-w-5xl bg-white p-6 rounded-lg shadow-md break-words">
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
    );
};

export default GradedFileView;
