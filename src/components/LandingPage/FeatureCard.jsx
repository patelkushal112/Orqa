// src/components/LandingPage/FeatureCard.jsx

/**
 * @file FeatureCard.jsx
 * @description This component renders a dynamic and animated "feature card" for the landing page.
 * @highlight This component is responsible for displaying the animated feature cards on the landing page.
 *
 * This component is highly versatile, with its appearance and content determined by the `card.type` prop.
 * It uses `framer-motion` for smooth animations and includes several distinct visual representations for features like:
 * - AI-powered chat conversations
 * - Interactive graphing
 * - PDF export functionality
 * - Step-by-step solution keys
 * - Automated grading
 *
 * Each card type has a unique, engaging graphic that animates on hover to create a rich user experience.
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LuMousePointer2 } from 'react-icons/lu';

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

const FeatureCard = ({ card, index, className }) => {
    
    /**
     * Renders the appropriate graphic inside the feature card based on the `card.type`.
     * Each case returns a unique JSX element representing a specific feature.
     */
    const renderGraphic = () => {
        switch (card.type) {
            // Renders a mock chat conversation
            case "conversation":
                return (
                    <div className="w-full h-full p-4 flex flex-col justify-center space-y-3">
                        {/* Chat bubbles with hover effects */}
                        <div className="flex justify-end">
                            <div className="bg-slate-700 text-white text-xs px-3 py-2 rounded-lg max-w-[70%] transition-colors duration-300 group-hover:bg-indigo-500">
                                Can you help me create a math quiz?
                            </div>
                        </div>
                        <div className="flex justify-start">
                            <div className="bg-gray-100 text-gray-800 text-xs px-3 py-2 rounded-lg max-w-[70%]">
                                Of course! What topic and grade level?
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <div className="bg-slate-700 text-white text-xs px-3 py-2 rounded-lg max-w-[70%] transition-colors duration-300 group-hover:bg-indigo-500">
                                Grade 12 calculus, derivatives
                            </div>
                        </div>
                    </div>
                );
            
            // Renders a mock graph visualization
            case "graph":
                return (
                    <div className="w-full h-full p-6 flex flex-col justify-center items-center space-y-3">
                        <svg viewBox="0 0 100 100" className="w-full h-full">
                            {/* Axis lines */}
                            <line x1="0" y1="50" x2="100" y2="50" stroke="#e5e7eb" strokeWidth="1" />
                            <line x1="50" y1="0" x2="50" y2="100" stroke="#e5e7eb" strokeWidth="1" />
                            {/* Animated graph path */}
                            <path d="M 5,90 C 25,10 75,10 95,90" strokeWidth="3" fill="none" strokeLinecap="round" className="stroke-slate-700 group-hover:stroke-indigo-500 transition-colors duration-300" />
                        </svg>
                        <div className="text-sm font-mono text-gray-800 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg border border-gray-200">
                            f(x) = -x² + 4
                        </div>
                    </div>
                );
            
            // Renders a visual representation of exporting questions to PDF
            case "pdf":
                return (
                    <div className="w-full h-full p-4 flex flex-col justify-center items-center space-y-4">
                        <div className="flex items-center justify-center w-full">
                            {/* Animated stack of question cards */}
                            <div className="relative w-24 h-24 group-hover:w-32 group-hover:h-24 transition-all duration-500 ease-in-out">
                                <div className="absolute w-16 h-20 bg-white border border-gray-200 rounded-lg shadow-md transform -rotate-12 top-2 left-0 flex items-center justify-center p-1 transition-all duration-500 ease-in-out group-hover:rotate-0 group-hover:top-1 group-hover:-left-10 group-hover:scale-110">
                                    <span className="font-bold text-indigo-500 text-xs">Q1</span>
                                </div>
                                <div className="absolute w-16 h-20 bg-white border border-gray-200 rounded-lg shadow-md transform rotate-6 top-1 left-8 flex items-center justify-center p-1 transition-all duration-500 ease-in-out group-hover:rotate-0 group-hover:top-1 group-hover:left-0 group-hover:scale-110">
                                    <span className="font-bold text-indigo-500 text-xs">Q2</span>
                                </div>
                                <div className="absolute w-16 h-20 bg-white border border-gray-200 rounded-lg shadow-md flex items-center justify-center transform -rotate-3 top-5 left-4 p-1 transition-all duration-500 ease-in-out group-hover:rotate-0 group-hover:top-1 group-hover:left-10 group-hover:scale-110">
                                    <span className="font-bold text-indigo-500 text-xs">Q3</span>
                                </div>
                            </div>

                            {/* Arrow indicating transformation */}
                            <svg className="w-10 h-10 text-gray-300 ml-1 mr-2 transition-all duration-500 ease-in-out group-hover:scale-110 group-hover:text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>

                            {/* PDF Icon */}
                            <div className="w-16 h-20 bg-red-500 rounded-lg flex items-center justify-center shadow-lg transition-all duration-500 ease-in-out group-hover:scale-110 group-hover:shadow-xl">
                                <div className="text-white text-xl font-bold">PDF</div>
                            </div>
                        </div>
                        <div className="text-center font-semibold text-gray-700 text-sm transition-colors duration-300 group-hover:text-indigo-600">Export Questions</div>
                    </div>
                );
            
            // Renders a mock solution key with blurred steps that reveal on hover
            case "solution":
                return (
                    <div className="w-full h-full p-4 flex flex-col justify-center items-center">
                        <div className="bg-white border-2 border-gray-200 rounded-lg shadow-lg p-4 w-full max-w-xs text-left">
                            {/* Question */}
                            <div className="mb-3">
                                <p className="text-xs text-gray-500 font-semibold uppercase">Question</p>
                                <p className="text-sm text-gray-800 font-medium font-sans">Find the derivative of f(x) = x².</p>
                            </div>

                            {/* Solution steps that are initially blurred */}
                            <div className="space-y-2 border-t border-gray-200 pt-3 blur-sm group-hover:blur-none transition-all duration-500 ease-in-out">
                                <p className="text-xs text-gray-500 font-semibold uppercase">Solution</p>
                                <div className="flex items-start space-x-2">
                                    <span className="text-indigo-500 text-sm mt-px">1.</span>
                                    <p className="text-xs text-gray-600">Apply power rule: d/dx(xⁿ) = nxⁿ⁻¹</p>
                                </div>
                                <div className="flex items-start space-x-2">
                                    <span className="text-indigo-500 text-sm mt-px">2.</span>
                                    <p className="text-xs text-gray-600">Substitute n=2: f'(x) = 2x²⁻¹</p>
                                </div>
                                <div className="flex items-center space-x-2 mt-2">
                                    <svg className="w-5 h-5 text-indigo-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <p className="text-sm text-gray-800 font-semibold">Answer: f'(x) = 2x</p>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            
            // Renders a mock auto-grading interface
            case "grading":
                return (
                    <div className="w-full h-full p-4 flex flex-col justify-center items-center">
                        <div className="relative w-full max-w-xs flex items-center justify-center h-full">
                            {/* Mock PDF document */}
                            <div className="bg-white border-2 border-gray-200 rounded-lg shadow-lg p-3 w-full h-3xl transition-all duration-500 ease-in-out group-hover:shadow-xl">
                                {/* PDF Header */}
                                <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-3 h-4 bg-red-500 rounded-sm"></div>
                                        <span className="text-xs font-semibold text-gray-700">Math Quiz</span>
                                    </div>
                                    <span className="text-xs text-gray-500">Page 1</span>
                                </div>
                                
                                {/* Content with grading overlays that appear on hover */}
                                <div className="space-y-2">
                                    {/* Correct Answer */}
                                    <div className="relative">
                                        <div className="text-xs text-gray-800 mb-1">1. Find the derivative of f(x) = x²</div>
                                        <div className="text-xs text-gray-600 ml-4 mb-2">Student Answer: 2x</div>
                                        <div className="absolute inset-0 bg-green-200 opacity-0 group-hover:opacity-30 transition-opacity duration-500 ease-in-out rounded"></div>
                                        <div className="absolute right-2 top-0 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                    </div>
                                    
                                    {/* Incorrect Answer */}
                                    <div className="relative">
                                        <div className="text-xs text-gray-800 mb-1">2. Solve: 2x + 5 = 13</div>
                                        <div className="text-xs text-gray-600 ml-4 mb-2">Student Answer: x = 3</div>
                                        <div className="absolute inset-0 bg-red-200 opacity-0 group-hover:opacity-30 transition-opacity duration-500 ease-in-out rounded"></div>
                                        <div className="absolute right-2 top-0 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </div>
                                    </div>
                                    
                                    {/* Another Correct Answer */}
                                    <div className="relative">
                                        <div className="text-xs text-gray-800 mb-1">3. Factor: x² - 4</div>
                                        <div className="text-xs text-gray-600 ml-4 mb-2">Student Answer: (x+2)(x-2)</div>
                                        <div className="absolute inset-0 bg-green-200 opacity-0 group-hover:opacity-30 transition-opacity duration-500 ease-in-out rounded"></div>
                                        <div className="absolute right-2 top-0 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Score */}
                                <div className="absolute bottom-2 right-2 text-xs font-semibold text-slate-700 transition-colors duration-300 group-hover:text-indigo-600">
                                    Score: <span className="text-slate-700 group-hover:text-indigo-600 transition-colors duration-300">67%</span>
                                </div>
                            </div>
                            
                            {/* Animated scan line effect on hover */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out pointer-events-none">
                                <div className="w-full h-full bg-gradient-to-b from-transparent via-blue-200/20 to-transparent animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                );
            
            case "share":
                return (
                    <div className="w-full h-full p-4 flex flex-col justify-center items-center">
                        <div className="relative w-full max-w-xs flex items-center justify-center h-full">
                            {/* Q-Cards Stack */}
                            <div className="relative w-40 h-48 group-hover:w-44 group-hover:h-52 transition-all duration-500 ease-in-out">
                                {/* Background Q-Card */}
                                <div className="absolute w-24 h-28 bg-white border-2 border-gray-200 rounded-lg shadow-md transform -rotate-6 top-4 left-2 transition-all duration-500 ease-in-out group-hover:rotate-0 group-hover:top-2 group-hover:left-0 group-hover:scale-110">
                                    <div className="p-3">
                                        <div className="text-sm font-bold text-slate-700 group-hover:text-purple-600 transition-colors duration-300 mb-1 relative">
                                            Calculus Quiz
                                            {/* Blue cursor */}
                                            <div className="absolute -right-1 top-0 w-0.5 h-3 bg-blue-500 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                        </div>
                                        <div className="text-xs text-slate-700 group-hover:text-purple-600 transition-colors duration-300 relative">
                                            5 questions
                                            {/* Green cursor */}
                                            <div className="absolute -right-1 top-0 w-0.5 h-3 bg-green-500 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{animationDelay: '0.5s'}}></div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Middle Q-Card */}
                                <div className="absolute w-24 h-28 bg-white border-2 border-gray-200 rounded-lg shadow-md transform rotate-3 top-2 left-6 transition-all duration-500 ease-in-out group-hover:rotate-0 group-hover:top-1 group-hover:left-4 group-hover:scale-110">
                                    <div className="p-3">
                                        <div className="text-sm font-bold text-slate-700 group-hover:text-purple-600 transition-colors duration-300 mb-1 relative">
                                            Algebra Set
                                            {/* Purple cursor */}
                                            <div className="absolute -right-1 top-0 w-0.5 h-3 bg-purple-500 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{animationDelay: '1s'}}></div>
                                        </div>
                                        <div className="text-xs text-slate-700 group-hover:text-purple-600 transition-colors duration-300 relative">
                                            8 questions
                                            {/* Blue cursor */}
                                            <div className="absolute -right-1 top-0 w-0.5 h-3 bg-blue-500 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{animationDelay: '1.5s'}}></div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Front Q-Card */}
                                <div className="absolute w-24 h-28 bg-white border-2 border-gray-200 rounded-lg shadow-md flex items-center justify-center transform -rotate-2 top-6 left-4 transition-all duration-500 ease-in-out group-hover:rotate-0 group-hover:top-0 group-hover:left-8 group-hover:scale-110">
                                    <div className="p-3">
                                        <div className="text-sm font-bold text-slate-700 group-hover:text-purple-600 transition-colors duration-300 mb-1 relative">
                                            Geometry
                                            {/* Green cursor */}
                                            <div className="absolute -right-1 top-0 w-0.5 h-3 bg-green-500 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{animationDelay: '0.3s'}}></div>
                                        </div>
                                        <div className="text-xs text-slate-700 group-hover:text-purple-600 transition-colors duration-300 relative">
                                            6 questions
                                            {/* Purple cursor */}
                                            <div className="absolute -right-1 top-0 w-0.5 h-3 bg-purple-500 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{animationDelay: '0.8s'}}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Share Icons */}
                            <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out">
                                <div className="bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                                    </svg>
                                </div>
                            </div>
                            {/* Teacher Avatars */}
                            <div className="absolute -bottom-4 -left-4 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out">
                                <div className="flex space-x-1">
                                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-xs font-bold">S</span>
                                    </div>
                                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-xs font-bold">M</span>
                                    </div>
                                    <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-xs font-bold">J</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            default:
                return (
                    <div className="w-full h-full p-4 flex items-center justify-center">
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                            <div className="text-gray-500 text-2xl">📝</div>
                        </div>
                    </div>
                );
        }
    };

    return (
        // Main card container with framer-motion animations
        <motion.div
            className={`relative ${className} group`}
            whileHover={{ scale: 1.03, y: -8, transition: { duration: 0.2 } }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
        >
            <div className="bg-white/90 backdrop-blur-sm rounded-xl overflow-hidden border-2 border-gray-100 hover:shadow-lg transition-shadow duration-300 h-[30rem]">
                {/* Graphic area */}
                <div className="aspect-square bg-gradient-to-br from-white/80 to-gray-50/80 backdrop-blur-sm">
                    {renderGraphic()}
                </div>
                
                {/* Text area */}
                <div className="flex-1 p-4 flex flex-col justify-center">
                    <h3 className="font-semibold text-gray-900 text-lg mb-1 font-sansation">
                        {card.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed font-sansation-light">
                        {card.subtext || getDefaultSubtext(card.title)}
                    </p>
                </div>
            </div>
        </motion.div>
    );
};

// ----------------------------------------------------------------
// Helper Function
// ----------------------------------------------------------------

/**
 * Provides default subtext for a feature card if none is provided.
 * @param {string} title - The title of the card.
 * @returns {string} The default subtext.
 */
const getDefaultSubtext = (title) => {
    switch (title) {
        case "AI Chatbot":
            return "Get instant help with math questions and explanations";
        case "Interactive Graphing":
            return "Visualize functions and mathematical concepts";
        case "PDF Export":
            return "Generate professional documents instantly";
        case "Solution Keys":
            return "Detailed step-by-step solutions for every problem";
        case "Automatic Marking":
            return "Save time with AI-powered grading and feedback";
        case "Share Q-Cards":
            return "Collaborate and share question sets with other teachers";
        default:
            return "Enhance your teaching experience with powerful tools";
    }
};

export default FeatureCard;
