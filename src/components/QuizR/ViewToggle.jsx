// src/components/QuizR/ViewToggle.jsx

/**
 * @file ViewToggle.jsx
 * @description A component that renders a floating panel with toggle buttons to switch between different views.
 * @highlight A compact, collapsible side panel that allows users to switch between 'Desmos', 'PDF', 'Solution Key', and 'Chat' views.
 *
 * This component is designed to be positioned on the right side of its parent container. It features:
 * - A main panel that can be hidden or shown using a chevron handle.
 * - A set of buttons, each corresponding to a specific view.
 * - Visual feedback to indicate the currently active view.
 * - The entire panel is only visible when the main right-hand panel of the application is open.
 *
 * @param {object} props - The properties passed to the component.
 * @param {boolean} props.isRightPanelOpen - A boolean that determines whether the main right-hand panel is open, which in turn controls the visibility of this toggle component.
 * @param {string} props.rightPanelView - A string representing the currently active view (e.g., 'desmos', 'pdf', 'chat', 'solution').
 * @param {function} props.setRightPanelView - A callback function from the parent component to update the active view.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useState } from 'react';
import { FiActivity, FiFileText } from 'react-icons/fi';
import { RiGeminiLine } from 'react-icons/ri';
import { VscKey } from 'react-icons/vsc';
import { FaChevronRight, FaChevronLeft } from 'react-icons/fa';

// ================================================================
// ViewPanelToggle Component
// ================================================================

const ViewPanelToggle = ({ isRightPanelOpen, rightPanelView, setRightPanelView }) => {
    // ----------------------------------------------------------------
    // State Management
    // ----------------------------------------------------------------

    // State to control the visibility of the button panel itself (expanded or collapsed).
    const [isPanelVisible, setIsPanelVisible] = useState(true);

    // ----------------------------------------------------------------
    // Render Logic
    // ----------------------------------------------------------------

    return (
        <>
            {/* The entire component is only rendered if the main right panel is open. */}
            {isRightPanelOpen && (
                <div
                    className={`absolute z-10 top-1/2 -translate-y-1/2 flex items-center transition-transform duration-300 ease-in-out`}
                    style={{
                        right: '1rem',
                        // CSS transform to slide the panel in and out of view.
                        transform: `translateY(-50%) translateX(${isPanelVisible ? '0' : 'calc(100% - 1.5rem)'})`,
                    }}
                >
                    {/* Handle to toggle the visibility of the view selection panel. */}
                    <button
                        onClick={() => setIsPanelVisible(!isPanelVisible)}
                        className="bg-transparent p-1 rounded-full text-slate-600 hover:text-slate-400 focus:outline-none -mr-1 z-20"
                        aria-label={isPanelVisible ? "Hide view controls" : "Show view controls"}
                    >
                        {isPanelVisible ? <FaChevronRight className="w-4 h-4" /> : <FaChevronLeft className="w-4 h-4" />}
                    </button>

                    {/* The panel containing the view selection buttons. */}
                    <div
                        className={`shadow-md flex gap-1 p-1 bg-white rounded-full flex-col pointer-events-auto transition-opacity duration-150 ${isPanelVisible ? 'opacity-100' : 'opacity-0'
                            }`}
                    >
                        {/* Button for 'Desmos' view */}
                        <button
                            onClick={() => setRightPanelView('desmos')}
                            className={`px-2 py-2 rounded-full transition-colors ${rightPanelView === 'desmos'
                                    ? 'bg-transparent text-[#9f76ff]' // Active state
                                    : 'bg-transparent text-slate-600 hover:text-slate-400' // Inactive state
                                }`}
                            aria-label="Toggle Desmos View"
                            disabled={!isPanelVisible}
                        >
                            <FiActivity className="w-5 h-5" />
                        </button>

                        {/* Button for 'PDF' view */}
                        <button
                            onClick={() => setRightPanelView('pdf')}
                            className={`px-2 py-2 rounded-full transition-colors ${rightPanelView === 'pdf'
                                    ? 'bg-transparent text-[#9f76ff]' // Active state
                                    : 'bg-transparent text-slate-600 hover:text-slate-400' // Inactive state
                                }`}
                            aria-label="Toggle PDF View"
                            disabled={!isPanelVisible}
                        >
                            <FiFileText className="w-5 h-5" />
                        </button>

                        {/* Button for 'Solution Key' view */}
                        <button
                            onClick={() => setRightPanelView('solution')}
                            className={`px-2 py-2 rounded-full transition-colors ${rightPanelView === 'solution'
                                    ? 'bg-transparent text-[#9f76ff]' // Active state
                                    : 'bg-transparent text-slate-600 hover:text-slate-400' // Inactive state
                                }`}
                            aria-label="Toggle Solution Key View"
                            disabled={!isPanelVisible}
                        >
                            <VscKey className="w-5 h-5" />
                        </button>

                        {/* Button for 'Chat' view */}
                        <button
                            onClick={() => setRightPanelView('chat')}
                            className={`px-2 py-2 rounded-full transition-colors ${rightPanelView === 'chat'
                                    ? 'bg-transparent text-[#9f76ff]' // Active state
                                    : 'bg-transparent text-slate-600 hover:text-slate-400' // Inactive state
                                }`}
                            aria-label="Toggle Chat View"
                            disabled={!isPanelVisible}
                        >
                            <RiGeminiLine className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default ViewPanelToggle;
