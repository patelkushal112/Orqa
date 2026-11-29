// src/components/QuizR/ChatUI.jsx

/**
 * @file ChatUI.jsx
 * @description This component renders the main chat interface for interacting with the AI model to generate quiz questions.
 * @highlight A feature-rich chat interface that supports real-time streaming responses, file attachments (including curriculum context), and dynamic rendering of generated quizzes.
 *
 * Key Features:
 * - **Streaming Responses:** Handles real-time responses from the backend using the Fetch API and ReadableStream.
 * - **Rich Content Support:** Renders text, LaTeX math (via KaTeX), and quizzes dynamically within the chat flow.
 * - **Dynamic UI:** Features an auto-resizing input textarea and auto-scrolling to the latest message.
 * - **Markdown Rendering:** Utilizes `react-markdown` to display formatted messages.
 * - **Quiz Integration:** Displays generated quizzes using the `ChatQCard` component and allows them to be added to the current quiz.
 * - **Temporary Quiz Handling:** Manages temporary quiz IDs for unsaved quizzes and transfers chat history upon saving.
 * - **File Attachments:** Allows users to attach files to provide context for the AI.
 * - **Curriculum Context:** Users can select from available curriculum files to guide question generation.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import remarkBreaks from 'remark-breaks';
import { useAuth, useSubscription } from '../../context/AuthContext';
import LimitModal from '../Utilities/LimitModal';

// ----------------------------------------------------------------
// Import Components and Assets
// ----------------------------------------------------------------

import ChatQCard from './ChatQCard';
import FileInputButton from './FileInput';
import { darkOrca } from '../../assets';
import { BiSolidSend } from 'react-icons/bi';
import { LuBrainCircuit, LuCircleUser } from 'react-icons/lu';
import { FiChevronDown, FiFile } from 'react-icons/fi';

// ================================================================
// Helper Functions and Constants
// ================================================================

/**
 * @description Generates a temporary unique ID for new quizzes before they are saved.
 * @returns {string} A temporary ID string.
 */
const generateTempId = () => {
    return 'temp_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
};

/**
 * @description A list of predefined prompt suggestions to help users get started.
 */
const promptSuggestions = [
    {
        title: 'Tricky Multiple-Choice',
        description: 'Generate multiple-choice questions with tricky wrong answers.',
        prompt: 'Generate 3 multiple-choice questions on trigonometry. The incorrect answer choices should be based on common student misconceptions.',
    },
    {
        title: 'Real-World Application',
        description: 'Create a exponential problem based on a real-life situation.',
        prompt: 'Create a short question, on a real-world scenario that requires students to apply their knowledge of exponentials to find a solution.',
    },
    {
        title: 'Higher-Order Thinking',
        description: 'Ask questions that require analysis and evaluation.',
        prompt: 'Design a question that encourages higher-order thinking (e.g., analysis, evaluation, creation) about forces and motion in physics. For example, ask students to compare and contrast two things, or to create a solution to a problem.',
    },
];

// ================================================================
// MemoizedMessage Component
// ================================================================

/**
 * @description A memoized component to render a single chat message, optimizing performance by preventing re-renders of unchanged messages.
 * @param {object} props - The properties passed to the component.
 * @param {object} props.msg - The message object to render.
 * @param {object} props.markdownComponents - Memoized components object for ReactMarkdown.
 */
const MemoizedMessage = React.memo(function MemoizedMessage({ msg, markdownComponents }) {
    const isUser = msg.sender === 'user';

    /**
     * @description Processes markdown text to handle backslashes correctly for KaTeX rendering, ensuring LaTeX commands are not escaped.
     * @param {string} text - The raw text from the message.
     * @returns {string} The processed text ready for rendering.
     */
    const processMarkdownText = (text) => {
        if (!text) return '';
        // This regex splits the text by JSON code blocks but keeps the blocks in the resulting array.
        const jsonRegex = /(```json\n[\s\S]*?\n```)/g;
        const parts = text.split(jsonRegex);

        // Process each part, un-escaping backslashes only in non-JSON parts.
        return parts.map(part => {
            if (part.startsWith('```json')) {
                return part; // Return JSON blocks as is.
            }
            // Changes '\\' to '\' for LaTeX commands (e.g., '\\frac' becomes '\frac').
            return part.replace(/\\\\(?=[a-zA-Z]{2})/g, '\\');
        }).join('');
    };

    const displayText = isUser ? msg.text : processMarkdownText(msg.text);

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div
                className={`text-sm font-helvetica p-2 px-4 ${isUser
                        ? 'text-slate-300 shadow-md bg-slate-900 rounded-t-2xl rounded-l-2xl rounded-ee-md max-w-sm'
                        : 'bg-slate-100 shadow-md text-slate-600 rounded-2xl markdown-body max-w-full'
                    }`}
            >
                {isUser ? (
                    // Layout for user messages
                    <div>
                        <LuCircleUser className="w-5 h-5 text-slate-300 mb-1" />
                        <div>{msg.text}</div>
                        <div className="flex flex-col gap-1 mt-1">
                            {msg.file && (
                                <div className="text-xs text-slate-400 flex items-center gap-1">
                                    <FiFile className="w-3 h-3" />
                                    Attached: {msg.file}
                                </div>
                            )}
                            {msg.curriculum && (
                                <div className="text-xs text-slate-400 flex items-center gap-1">
                                    <FiFile className="w-3 h-3" />
                                    Using curriculum: {typeof msg.curriculum === 'string' ? msg.curriculum : msg.curriculum.filename}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    // Layout for bot messages
                    <div>
                        <LuBrainCircuit className='w-5 h-5 text-slate-900' />
                        {msg.streaming && (
                            <span className="ml-2 flex items-center">
                                <span className="streaming-text">Generating response...</span>
                            </span>
                        )}
                        <ReactMarkdown
                            remarkPlugins={[remarkMath, remarkBreaks]}
                            rehypePlugins={[rehypeKatex]}
                            // Use custom code renderer for quiz cards
                            components={msg.quizList?.length > 0 ? markdownComponents : {}}
                        >
                            {displayText}
                        </ReactMarkdown>
                    </div>
                )}
            </div>
        </div>
    );
}, (prevProps, nextProps) => {
    // Custom comparison function to prevent unnecessary re-renders
    return (
        prevProps.msg.id === nextProps.msg.id &&
        prevProps.msg.text === nextProps.msg.text &&
        prevProps.msg.streaming === nextProps.msg.streaming &&
        prevProps.msg.quizList?.length === nextProps.msg.quizList?.length &&
        prevProps.markdownComponents === nextProps.markdownComponents
    );
});

// ================================================================
// ChatUI Component
// ================================================================

const ChatUI = ({ onAddToQuiz, quizId, onQuizSaved }) => {
    // ----------------------------------------------------------------
    // State Management
    // ----------------------------------------------------------------

    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentQuizId, setCurrentQuizId] = useState(quizId);
    const [selectedFile, setSelectedFile] = useState(null);
    const [curriculumFiles, setCurriculumFiles] = useState([]);
    const [selectedCurriculum, setSelectedCurriculum] = useState(null);
    const [showCurriculumDropdown, setShowCurriculumDropdown] = useState(false);
    const [showChatLimitModal, setShowChatLimitModal] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    // Get subscription context for refreshing usage data
    const { user } = useAuth();
    const { refreshSubscription, canUseFeature, getUsageInfo } = useSubscription();

    // ----------------------------------------------------------------
    // Refs
    // ----------------------------------------------------------------

    const textareaRef = useRef(null);
    const scrollBoxRef = useRef(null);
    const messageContainerRef = useRef(null);

    // ----------------------------------------------------------------
    // Event Handlers
    // ----------------------------------------------------------------

    const handleMessageChange = (e) => {
        const { value } = e.target;
        // Capitalize the first letter of the message.
        setMessage(value.charAt(0).toUpperCase() + value.slice(1));
    };

    const handleFileSelect = (file) => {
        setSelectedFile(file);
    };

    // ----------------------------------------------------------------
    // Effects
    // ----------------------------------------------------------------

    // Effect to set the quiz ID, generating a temporary one if needed.
    useEffect(() => {
        if (!quizId) {
            const tempId = generateTempId();
            setCurrentQuizId(tempId);
        } else {
            setCurrentQuizId(quizId);
        }
    }, [quizId]);


    // Effect to auto-resize the textarea height based on content.
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            const newHeight = Math.max(textareaRef.current.scrollHeight, textareaRef.current.clientHeight);
            textareaRef.current.style.height = `${newHeight}px`;
        }
    }, [message]);

    // Reset textarea height on mount.
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    }, []);
    
    // Smooth scroll to bottom function
    const scrollToBottom = (smooth = false) => {
        const el = scrollBoxRef.current;
        if (el) {
            if (smooth) {
                el.scrollTo({
                    top: el.scrollHeight,
                    behavior: 'smooth'
                });
            } else {
                el.scrollTop = el.scrollHeight;
            }
        }
    };

    // Ensure chat is scrolled to bottom when messages change (but not during initial history load)
    useEffect(() => {
        if (messages.length > 0 && !isLoadingHistory && !isInitialLoad) {
            // Wait for messages to render, then scroll to bottom smoothly
            const timeoutId = setTimeout(() => {
                scrollToBottom(true);
            }, 100);
            
            return () => clearTimeout(timeoutId);
        }
    }, [messages.length, isLoadingHistory, isInitialLoad]);

    // ----------------------------------------------------------------
    // API and Data Handling
    // ----------------------------------------------------------------

    /**
     * @description Transfers chat messages from a temporary quiz ID to a real one after the quiz is saved.
     * @param {string} tempId - The temporary ID of the unsaved quiz.
     * @param {string} realQuizId - The permanent ID of the saved quiz.
     */
    const transferMessagesToRealQuiz = async (tempId, realQuizId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/chat/transfer-messages`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ tempId, realQuizId }),
            });
            if (!response.ok) throw new Error('Unable to save your conversation. Please try again.');
            const result = await response.json();
            setCurrentQuizId(realQuizId);
            return result;
        } catch (error) {
            console.error('Error transferring messages:', error);
            throw error;
        }
    };

    // Exposes the transfer function to the parent component via the onQuizSaved callback.
    useEffect(() => {
        if (onQuizSaved && typeof onQuizSaved === 'function') {
            const callback = {
                transferMessages: (realQuizId) => {
                    if (currentQuizId && currentQuizId.startsWith('temp_')) {
                        return transferMessagesToRealQuiz(currentQuizId, realQuizId);
                    }
                    return Promise.resolve();
                }
            };
            onQuizSaved(callback);
        }
    }, [currentQuizId, onQuizSaved]);

    // Fetches chat history when a valid quiz ID is available.
    useEffect(() => {
        const loadChatHistory = async () => {
            if (!currentQuizId || currentQuizId.startsWith('temp_')) {
                setIsInitialLoad(false);
                return;
            }
            try {
                setIsLoadingHistory(true);
                
                const token = localStorage.getItem('token');
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/chat/quizzes/${currentQuizId}/chat`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                if (!response.ok) throw new Error('Unable to load chat history. Please try again.');
                const history = await response.json();
                
                // Map curriculum info to expected format
                const mappedHistory = history.map(msg => ({
                    ...msg,
                    curriculum: msg.curriculum ? { curriculumId: msg.curriculum.curriculumId, filename: msg.curriculum.filename } : null
                }));
                
                // Set messages first
                setMessages(mappedHistory);
                
                // Wait for DOM to update, then handle scrolling and loading states
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        // Scroll to bottom instantly for initial load (no jumping)
                        scrollToBottom(false);
                        
                        // Then set loading states to false with a slight delay for smooth transition
                        setTimeout(() => {
                            setIsLoadingHistory(false);
                            setTimeout(() => {
                                setIsInitialLoad(false);
                            }, 100);
                        }, 100);
                    });
                });
            } catch (error) {
                console.error('Error loading chat history:', error);
                setIsLoadingHistory(false);
                setIsInitialLoad(false);
            }
        };
        loadChatHistory();
    }, [currentQuizId]);

    /**
     * @description Fetches the list of curriculum files for the current course.
     */
    useEffect(() => {
        const fetchCurriculumFiles = async () => {
            try {
                const token = localStorage.getItem('token');
                const courseId = window.location.pathname.split('/')[2];
                if (!courseId) return;

                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses/${courseId}/curriculum`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (!response.ok) throw new Error('Unable to load course materials. Please refresh the page and try again.');
                const data = await response.json();
                setCurriculumFiles(data);
            } catch (error) {
                console.error('Error fetching curriculum files:', error);
            }
        };
        fetchCurriculumFiles();
    }, []);

    /**
     * @description Handles chat message sending with limit checking
     */
    const handleChatMessageClick = async (e) => {
        e.preventDefault();
        if ((!message.trim() && !selectedFile) || isLoading) return;

        // Check if user can send more chat requests
        if (!canUseFeature('chatRequestsThisMonth')) {
            setShowChatLimitModal(true);
            return;
        }
        
        // If within limits, send the message
        handleSendMessage(e);
    };

    /**
     * @description Main function to send a message (and optional file) to the backend and handle the streaming response.
     */
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if ((!message.trim() && !selectedFile) || isLoading) return;

        const userMessage = {
            id: generateTempId(),
            text: message.trim(),
            sender: 'user',
            file: selectedFile ? selectedFile.name : null,
            curriculum: selectedCurriculum ? { curriculumId: selectedCurriculum._id, filename: selectedCurriculum.filename } : null
        };

        setMessages(prev => [...prev, userMessage]);
        setMessage('');
        setSelectedFile(null);
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
        
        // Smooth scroll to show new message
        setTimeout(() => scrollToBottom(true), 100);

        const formData = new FormData();
        formData.append('message', userMessage.text);
        formData.append('quizId', currentQuizId);
        if (selectedFile) formData.append('file', selectedFile);
        if (selectedCurriculum) formData.append('curriculumId', selectedCurriculum._id);

        setIsLoading(true);

        const botMessageId = generateTempId();
        const botPlaceholder = { id: botMessageId, text: '', sender: 'bot', streaming: true };
        setMessages(prev => [...prev, botPlaceholder]);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/chat/chat-with-file`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                
                // Check if it's a usage limit error
                if (response.status === 429 && errorData.code === 'USAGE_LIMIT_EXCEEDED') {
                    setShowChatLimitModal(true);
                    return;
                }
                
                throw new Error(`Unable to process your request. Please try again.`);
            }
            if (!response.body) throw new Error('Unable to get a response. Please try again.');

            const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
            let accumulatedText = '';

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                accumulatedText += value;
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === botMessageId ? { ...msg, text: accumulatedText } : msg
                    )
                );
            }

            // After streaming, finalize the message by parsing quizzes.
            const allParsedQuizzes = extractAllQuizJsons(accumulatedText);
            setMessages(prev =>
                prev.map(msg => {
                    if (msg.id === botMessageId) {
                        return { ...msg, streaming: false, quizList: allParsedQuizzes.length > 0 ? allParsedQuizzes : [] };
                    }
                    return msg;
                })
            );

            // Refresh subscription data to update usage statistics
            if (refreshSubscription) {
                refreshSubscription().catch(error => {
                    console.error('Error refreshing subscription after chat:', error);
                });
            }

        } catch (error) {
            console.error('Error during streaming:', error);
            setMessages(prev =>
                prev.map(msg =>
                    msg.id === botMessageId
                        ? { ...msg, text: `Error: ${error.message || 'Unable to get a streamed response.'}`, streaming: false }
                        : msg
                )
            );
        } finally {
            setIsLoading(false);
        }
    };

    // ----------------------------------------------------------------
    // Rendering Logic
    // ----------------------------------------------------------------

    /**
     * @description Extracts all JSON objects formatted as quiz questions from a block of text.
     * @param {string} text - The text containing potential quiz JSON.
     * @returns {Array<object>} An array of parsed quiz objects.
     */
    const extractAllQuizJsons = (text) => {
        const jsonRegex = /```json\n([\s\S]*?)\n```/g;
        const matches = text.match(jsonRegex);
        if (!matches) return [];

        const results = [];
        for (const rawBlock of matches) {
            const jsonStringMatch = rawBlock.match(/```json\n([\s\S]*?)\n```/);
            if (!jsonStringMatch || jsonStringMatch.length < 2) continue;
            try {
                results.push(JSON.parse(jsonStringMatch[1]));
            } catch (error) {
                console.error('Failed to parse JSON:', jsonStringMatch[1], error);
            }
        }
        return results;
    };

    /**
     * @description A custom renderer for react-markdown to handle code blocks. If a code block is valid JSON representing a quiz, it renders a ChatQCard.
     */
    const renderCode = React.useCallback(({ node, inline, className, children, ...props }) => {
        const value = String(children).replace(/\n$/, '');
        try {
            const json = JSON.parse(value);
            if (json && typeof json === 'object' && json.question && json.type) {
                return <ChatQCard question={json} onAddToQuiz={onAddToQuiz} />;
            }
        } catch (e) {
            // Not a valid JSON or not a quiz, fall through to default code rendering.
        }

        if (inline) {
            return <code className={className} {...props}>{children}</code>;
        } else {
            return (
                <pre {...props}>
                    <code className={className}>{children}</code>
                </pre>
            );
        }
    }, [onAddToQuiz]);
    
    // Memoize the components object to prevent unnecessary re-renders
    const markdownComponents = React.useMemo(() => ({
        code: renderCode
    }), [renderCode]);
    
    /**
     * @description Formats a file size in bytes into a more readable format (KB, MB).
     * @param {number} bytes - The file size in bytes.
     * @returns {string} The formatted file size.
     */
    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="flex flex-col h-full bg-white relative">
            {/* Curriculum Selection Dropdown */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10 p-4">
                <div className="relative">
                    <button
                        onClick={() => setShowCurriculumDropdown(!showCurriculumDropdown)}
                        className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${selectedCurriculum
                                ? 'bg-slate-100 text-slate-900'
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                    >
                        <input
                            type="checkbox"
                            checked={!!selectedCurriculum}
                            onChange={() => {
                                if (selectedCurriculum) {
                                    setSelectedCurriculum(null);
                                    setShowCurriculumDropdown(false);
                                } else {
                                    setShowCurriculumDropdown(true);
                                }
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-4 h-4 rounded border-slate-300 text-[#aa86ff] focus:ring-[#aa86ff]"
                        />
                        <span className="whitespace-nowrap">
                            {selectedCurriculum ? 'Using: ' + selectedCurriculum.filename : 'Attach Curriculum'}
                        </span>
                        <FiChevronDown className={`transition-transform ${showCurriculumDropdown ? 'rotate-180' : ''}`} />
                    </button>

                    {showCurriculumDropdown && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-72 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                            <div className="p-2">
                                {curriculumFiles.length === 0 ? (
                                    <div className="p-4 text-center text-slate-500 text-sm">No curriculum files available</div>
                                ) : (
                                    <div className="space-y-1">
                                        {curriculumFiles.map((file) => (
                                            <button
                                                key={file._id}
                                                onClick={() => {
                                                    setSelectedCurriculum(file);
                                                    setShowCurriculumDropdown(false);
                                                }}
                                                className={`w-full flex items-center justify-between p-2 text-sm rounded-lg transition-colors ${selectedCurriculum?._id === file._id
                                                        ? 'bg-slate-100 text-slate-900'
                                                        : 'hover:bg-slate-50 text-slate-700'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <FiFile className="text-slate-500 flex-shrink-0" />
                                                    <span className="truncate">{file.filename}</span>
                                                </div>
                                                <span className="text-xs text-slate-500 flex-shrink-0 ml-2">
                                                    {formatFileSize(file.size)}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Loading History Screen */}
            {isLoadingHistory && (
                <div className="absolute inset-0 flex flex-col items-center justify-center h-full text-center px-4 bg-white z-10 transition-opacity duration-300">
                    <div className="relative mb-6">
                        <div className="w-16 h-16 border-4 border-[#9f76ff]/20 rounded-full"></div>
                        <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-[#9f76ff] rounded-full animate-spin"></div>
                    </div>
                    <p className="text-lg text-gray-700 font-semibold mb-2">Loading chat history...</p>
                    <p className="text-sm text-gray-500">Preparing your conversation</p>
                    <div className="mt-4 flex space-x-1">
                        <div className="w-2 h-2 bg-[#9f76ff] rounded-full animate-pulse" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-[#9f76ff] rounded-full animate-pulse" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-[#9f76ff] rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></div>
                    </div>
                </div>
            )}

            {/* Initial Welcome Screen (shown when there are no messages and not loading) */}
            {messages.length === 0 && !isLoadingHistory && (
                <div className="flex flex-col items-center justify-center h-full text-center px-4">
                    <img src={darkOrca} alt="Orqa Logo" className="w-20 h-auto mb-2 hover:rotate-12 transition-transform duration-300 cursor-pointer" />
                    <h1 className="text-4xl font-helvetica sm:text-md mb-2 animate-text-gradient">How can we help?</h1>
                </div>
            )}

            {/* Message Display Area */}
            <div 
                ref={scrollBoxRef} 
                className={`flex-1 overflow-y-auto p-4 pt-16 scrollbar-track-transparent scrollbar-thin scrollbar-thumb-slate-900 transition-opacity duration-300 ${
                    isLoadingHistory ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
            >
                <div ref={messageContainerRef} className="flex flex-col justify-end min-h-full space-y-4 pb-4">
                    {messages.map((msg, index) => (
                        <div 
                            key={msg.id || msg._id || index} 
                            className={`transition-all duration-300 ${
                                isInitialLoad && !isLoadingHistory 
                                    ? 'animate-fade-in-up opacity-100' 
                                    : 'opacity-100'
                            }`}
                            style={{
                                animationDelay: isInitialLoad && !isLoadingHistory ? `${Math.min(index * 30, 500)}ms` : '0ms',
                                animationFillMode: 'both'
                            }}
                        >
                            <MemoizedMessage msg={msg} markdownComponents={markdownComponents} />
                        </div>
                    ))}
                </div>
            </div>

            {/* Prompt Suggestions (shown when there are no messages) */}
            {messages.length === 0 && !isLoading && (
                <div className="px-4 pb-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {promptSuggestions.map((suggestion, index) => (
                            <button
                                key={index}
                                onClick={() => setMessage(suggestion.prompt)}
                                className="p-3 text-left duration-200 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                            >
                                <p className="text-sm font-semibold text-slate-800">{suggestion.title}</p>
                                <p className="mt-1 text-xs text-slate-500">{suggestion.description}</p>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Message Input Form */}
            <form onSubmit={handleChatMessageClick} className="pb-4 pt-2 px-4 flex items-end gap-2">
                <textarea
                    ref={textareaRef}
                    value={message}
                    onChange={handleMessageChange}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleChatMessageClick(e);
                        }
                    }}
                    className="flex-1 rounded-2xl p-3 bg-slate-900 shadow text-slate-300 text-sm border-none outline-none resize-none overflow-hidden"
                    placeholder={isLoading ? "Generating response..." : "Type your message..."}
                    rows="1"
                    style={{ minHeight: '42px' }}
                    disabled={isLoading}
                />
                <FileInputButton
                    onFileSelect={handleFileSelect}
                    isLoading={isLoading}
                    isFileAttached={!!selectedFile}
                    fileName={selectedFile?.name}
                />
                <button
                    type="submit"
                    className={`bg-[#aa86ff] text-white rounded-full p-3 text-sm duration-200 transition-colors self-end ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#8869ce]'}`}
                    disabled={isLoading}
                >
                    <BiSolidSend className="w-5 h-5" />
                </button>
            </form>

            {/* Chat Request Limit Modal */}
            <LimitModal
                isOpen={showChatLimitModal}
                onClose={() => setShowChatLimitModal(false)}
                title="Chat Request Limit Reached"
                message="You've reached your monthly limit for chat requests. Upgrade your plan to send more messages or wait for your usage to reset."
                featureName="chat requests"
                usageInfo={getUsageInfo('chatRequestsThisMonth')}
                upgradeUrl="/settings"
            />
        </div>
    );
};

export default ChatUI;
