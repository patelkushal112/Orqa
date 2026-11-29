// src/components/QuizR/FileInput.jsx

/**
 * @file FileInputButton.jsx
 * @description A reusable component that provides a styled button for file uploads.
 * @highlight A clean and user-friendly file input button that visually indicates when a file is attached and shows the filename in a tooltip.
 *
 * This component abstracts the standard HTML file input element (`<input type="file">`)
 * to provide a more visually appealing and integrated button. It features:
 * - A hidden file input element, controlled by a visible button.
 * - A callback mechanism to pass the selected file to the parent component.
 * - A visual indicator (a small circle) to show when a file is attached.
 * - A tooltip that displays the name of the attached file on hover.
 * - A disabled state to prevent interaction during loading processes.
 *
 * @param {object} props - The properties passed to the component.
 * @param {function} props.onFileSelect - A callback function that is invoked with the selected `File` object or `null` if no file is selected.
 * @param {boolean} props.isLoading - A boolean to disable the button, typically during an ongoing operation like a file upload or API request.
 * @param {boolean} props.isFileAttached - A boolean to indicate whether a file is currently selected in the parent component, used to display the visual indicator.
 * @param {string} props.fileName - The name of the attached file, used for the tooltip.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useRef } from 'react';
import { MdAttachFile } from 'react-icons/md';

// ================================================================
// FileInputButton Component
// ================================================================

const FileInputButton = ({ onFileSelect, isLoading, isFileAttached, fileName }) => {
    // A ref to the hidden file input element to programmatically trigger a click.
    const fileInputRef = useRef(null);

    /**
     * @description Handles the `onChange` event of the hidden file input. It passes the selected file back to the parent component via the `onFileSelect` prop.
     * @param {React.ChangeEvent<HTMLInputElement>} event - The file input change event.
     */
    const handleFileChange = (event) => {
        if (event.target.files.length > 0) {
            // Pass the first selected file to the parent component.
            onFileSelect(event.target.files[0]);
        } else {
            // Inform the parent that no file was selected.
            onFileSelect(null);
        }
        // Reset the input value to allow selecting the same file again if the user cancels and re-selects.
        event.target.value = '';
    };

    /**
     * @description Triggers a click on the hidden file input element when the visible button is clicked.
     */
    const handleButtonClick = () => {
        fileInputRef.current.click();
    };

    return (
        <>
            {/* The actual file input is hidden from the user. */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />

            {/* The visible button that the user interacts with. */}
            <button
                type="button"
                onClick={handleButtonClick}
                className={`relative bg-[#aa86ff] text-white rounded-full p-3 text-sm duration-200 transition-colors self-end ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#8869ce]'}`}
                disabled={isLoading}
                // The title attribute provides a native browser tooltip.
                title={fileName ? `Attached: ${fileName}` : 'Attach file'}
            >
                <MdAttachFile className="w-5 h-5" />
                {/* A visual indicator (white circle) is shown when a file is attached. */}
                {isFileAttached && (
                    <span className="absolute top-0 right-0 w-3 h-3 bg-white rounded-full border border-[#aa86ff]"></span>
                )}
            </button>
        </>
    );
};

export default FileInputButton;
