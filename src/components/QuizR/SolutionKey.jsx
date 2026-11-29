// src/components/QuizR/SolutionKey.jsx

/**
 * @file SolutionKey.jsx
 * @description A component dedicated to displaying a solution key in PDF format, using `react-pdf`.
 * @highlight Renders a multi-page solution key PDF with zoom controls and provides floating controls for refreshing and downloading the document.
 *
 * This component functions as a specialized PDF viewer for solution keys and includes:
 * - **PDF Rendering:** Utilizes the `react-pdf` library to render the solution key document.
 * - **Zoom Controls:** Provides zoom in/out functionality for better PDF viewing.
 * - **Full Document View:** Displays all pages of the solution key in a continuous, scrollable format.
 * - **User Controls:** Provides floating buttons for refreshing the solution key (e.g., to see updates) and downloading it as a file.
 * - **Loading and Error States:** Informs the user when the solution key is loading or if it fails to load.
 *
 * @param {object} props - The properties passed to the component.
 * @param {string} props.pdfUrl - The URL of the solution key PDF file. This can be a blob URL or a direct link.
 * @param {function} props.onRefresh - A callback function executed when the refresh button is clicked.
 * @param {function} props.onDownload - A callback function executed when the download button is clicked.
 * @param {boolean} props.isLoading - A boolean that indicates if the solution key is currently being regenerated, used for the refresh button's loading state.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useState } from 'react';
import { Document, Page } from 'react-pdf';
// Import required CSS for react-pdf to correctly render text and annotation layers.
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import ActionDock from '../Utilities/ActionDock';

// ================================================================
// SolutionKey Component
// ================================================================

const SolutionKey = ({ pdfUrl, onRefresh, onDownload, isLoading, onCustomHeader }) => {
    // ----------------------------------------------------------------
    // State
    // ----------------------------------------------------------------

    // State to hold the total number of pages in the PDF.
    const [numPages, setNumPages] = useState(null);
    // State to store the zoom level (1.0 = 100%, 0.5 = 50%, 2.0 = 200%, etc.)
    const [zoomLevel, setZoomLevel] = useState(1.0);
    
    // Default PDF width (will be multiplied by zoom level)
    const DEFAULT_PDF_WIDTH = 600;

    // ----------------------------------------------------------------
    // Event Handlers
    // ----------------------------------------------------------------

    /**
     * @description A callback function for `react-pdf`'s `Document` component.
     * It is called when the PDF is successfully loaded and sets the number of pages.
     * @param {object} pdf - The PDF document object from react-pdf.
     * @param {number} pdf.numPages - The total number of pages in the PDF.
     */
    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
    }

    /**
     * @description Increases the zoom level by 0.25 (25%).
     */
    const handleZoomIn = () => {
        setZoomLevel(prev => Math.min(prev + 0.25, 3.0)); // Max zoom 300%
    };

    /**
     * @description Decreases the zoom level by 0.25 (25%).
     */
    const handleZoomOut = () => {
        setZoomLevel(prev => Math.max(prev - 0.25, 0.25)); // Min zoom 25%
    };

    /**
     * @description Resets the zoom level to 100%.
     */
    const handleZoomReset = () => {
        setZoomLevel(1.0);
    };

    // ----------------------------------------------------------------
    // Render Logic
    // ----------------------------------------------------------------

    return (
        <div className="h-full w-full flex flex-col relative bg-white">

            {/* PDF Display Area */}
            <div className="flex-1 w-full bg-white overflow-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-black p-8">
                {pdfUrl ? (
                    // If a PDF URL is available, render the document.
                    <div className="pdf-container relative flex flex-col items-center">
                        <Document
                            file={pdfUrl}
                            onLoadSuccess={onDocumentLoadSuccess}
                            loading={<div className="text-gray-500">Loading Solution Key...</div>}
                            error={<div className="text-red-500">Failed to load Solution Key.</div>}
                        >
                            {/* Render each page of the PDF. */}
                            {Array.from(new Array(numPages), (el, index) => (
                                <div
                                    key={`page_${index + 1}`}
                                    className="pdf-page-wrapper mb-8 shadow-lg"
                                >
                                    <Page
                                        pageNumber={index + 1}
                                        width={DEFAULT_PDF_WIDTH * zoomLevel}
                                        renderAnnotationLayer={true}
                                        renderTextLayer={true}
                                    />
                                </div>
                            ))}
                        </Document>
                    </div>
                ) : (
                    // Show a placeholder if no PDF is available.
                    <div className="w-full h-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                        <span className="text-gray-500">Solution Key Preview</span>
                    </div>
                )}
            </div>

            {/* Action Dock */}
            <ActionDock
                zoomLevel={zoomLevel}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onZoomReset={handleZoomReset}
                onSettings={onCustomHeader}
                onRefresh={onRefresh}
                onDownload={onDownload}
                isLoading={isLoading}
                refreshLabel="Refresh Solution Key"
                downloadLabel="Download Solution Key"
                settingsLabel="PDF Settings"
            />
        </div>
    );
};

export default SolutionKey;
