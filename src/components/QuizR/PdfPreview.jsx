// src/components/QuizR/PdfPreview.jsx

/**
 * @file PdfPreview.jsx
 * @description A component to display a live preview of a PDF document using `react-pdf`.
 * @highlight Renders a multi-page PDF with zoom controls and provides floating controls for refreshing and downloading the document.
 *
 * This component features:
 * - **Static PDF Rendering:** Uses the `react-pdf` library to render PDF pages at a fixed width.
 * - **Zoom Controls:** Provides zoom in/out functionality for better PDF viewing.
 * - **Page Navigation:** Displays all pages of the PDF document in a scrollable view.
 * - **Floating Controls:** Provides easily accessible buttons to refresh the PDF content or download the file.
 * - **Loading State:** Shows a loading indicator and disables the refresh button while a new PDF is being generated.
 *
 * @param {object} props - The properties passed to the component.
 * @param {string} props.pdfUrl - The URL of the PDF file to be displayed. Can be a blob URL or a direct link.
 * @param {function} props.onRefresh - A callback function to be executed when the refresh button is clicked.
 * @param {function} props.onDownload - A callback function to be executed when the download button is clicked.
 * @param {boolean} props.isLoading - A boolean indicating whether the PDF is currently being refreshed, used to show a loading state on the refresh button.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useState } from 'react';
import { Document, Page } from 'react-pdf';
// Import necessary CSS for react-pdf to render annotations and text layers correctly.
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import ActionDock from '../Utilities/ActionDock';

// ================================================================
// PdfPreview Component
// ================================================================

const PdfPreview = ({ pdfUrl, onRefresh, onDownload, onWordDownload, isLoading, onCustomHeader }) => {
    // ----------------------------------------------------------------
    // State
    // ----------------------------------------------------------------

    // State to store the total number of pages in the PDF document.
    const [numPages, setNumPages] = useState(null);
    // State to store the zoom level (1.0 = 100%, 0.5 = 50%, 2.0 = 200%, etc.)
    const [zoomLevel, setZoomLevel] = useState(1.0);
    
    // Default PDF width (will be multiplied by zoom level)
    const DEFAULT_PDF_WIDTH = 600;

    // ----------------------------------------------------------------
    // Event Handlers
    // ----------------------------------------------------------------

    /**
     * @description Callback function executed when the PDF document is successfully loaded by `react-pdf`.
     * It sets the total number of pages in the state.
     * @param {object} pdf - The PDF document object provided by react-pdf.
     * @param {number} pdf.numPages - The total number of pages in the document.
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

            {/* PDF Preview Area */}
            <div className="flex-1 w-full bg-white overflow-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-black px-8 py-20">
                {pdfUrl ? (
                    // If a PDF URL is available, render the PDF.
                    <div className="pdf-container relative flex flex-col items-center">
                        <Document
                            file={pdfUrl}
                            onLoadSuccess={onDocumentLoadSuccess}
                            loading={<div className="text-gray-500">Loading PDF...</div>}
                            error={<div className="text-red-500">Failed to load PDF.</div>}
                        >
                            {/* Map over the number of pages and render a Page component for each one. */}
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
                    // If no PDF is available, show a placeholder.
                    <div className="w-full h-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                        <span className="text-gray-500">PDF Preview</span>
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
                onWordDownload={onWordDownload}
                isLoading={isLoading}
                refreshLabel="Refresh PDF"
                downloadLabel="Download PDF"
                wordDownloadLabel="Download Word Doc"
                settingsLabel="PDF Settings"
            />
        </div>
    );
};

export default PdfPreview;
