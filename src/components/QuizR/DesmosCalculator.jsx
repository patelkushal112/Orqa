// src/components/QuizR/DesmosCalculator.jsx

/**
 * @file DesmosCalculator.jsx
 * @description This component provides a React wrapper for the Desmos Graphing Calculator API.
 * @highlight Dynamically fetches an API key, loads the Desmos API, and displays a graphing calculator with a given set of mathematical expressions.
 *
 * This component handles the entire lifecycle of the Des_mos calculator:
 * 1. Fetches the Desmos API key securely from the backend.
 * 2. Loads the external Desmos calculator script using the fetched API key.
 * 3. Initializes the graphing calculator in a specified DOM element.
 * 4. Plots a list of mathematical expressions provided via props.
 * 5. Cleans up the calculator instance and script when the component unmounts to prevent memory leaks.
 *
 * @param {object} props - The properties passed to the component.
 * @param {string[]} props.expressionsToPlot - An array of strings, where each string is a mathematical expression in LaTeX format to be plotted on the calculator.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';

// ================================================================
// DesmosCalculator Component
// ================================================================

const DesmosCalculator = forwardRef(({ expressionsToPlot }, ref) => {
    // ----------------------------------------------------------------
    // Refs and State Management
    // ----------------------------------------------------------------

    // Ref for the DOM element where the calculator will be mounted.
    const calculatorRef = useRef(null);
    // Ref to hold the Desmos calculator instance.
    const calculatorInstanceRef = useRef(null);
    // State to track if the Desmos API script has been loaded.
    const [desmosLoaded, setDesmosLoaded] = useState(false);
    // State to store the Desmos API key fetched from the backend.
    const [desmosApiKey, setDesmosApiKey] = useState(null);
    // State for handling and displaying errors.
    const [error, setError] = useState(null);

    useImperativeHandle(ref, () => ({
        // Expose the calculator instance to parent components
        getCalculator: () => calculatorInstanceRef.current,
        
        // Example of an exposed method:
        async captureScreenshot(options) {
            return new Promise((resolve, reject) => {
                if (!calculatorInstanceRef.current) {
                    reject(new Error("Calculator not initialized."));
                    return;
                }
                calculatorInstanceRef.current.asyncScreenshot(options, (dataUrl) => {
                    if (dataUrl) {
                        resolve(dataUrl);
                    } else {
                        reject(new Error("Failed to capture screenshot."));
                    }
                });
            });
        }
    }));
    
    // ----------------------------------------------------------------
    // Effects
    // ----------------------------------------------------------------

    /**
     * @description Effect to fetch the Desmos API key from the backend.
     * This runs only if the API key has not been fetched yet and no error has occurred.
     */
    useEffect(() => {
        const fetchDesmosApiKey = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/desmos/desmos-api-key`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                if (data.apiKey) {
                    setDesmosApiKey(data.apiKey);
                } else {
                    throw new Error("API key not found in backend response.");
                }
            } catch (err) {
                console.error("Failed to fetch Desmos API Key from backend:", err);
                setError("Failed to load Desmos calculator due to an API key issue.");
            }
        };

        if (!desmosApiKey && !error) {
            fetchDesmosApiKey();
        }
    }, [desmosApiKey, error]);

    /**
     * @description Effect to load the Desmos calculator script from their CDN.
     * This effect is triggered once the API key is successfully fetched.
     * It also handles the cleanup of the script and calculator instance on component unmount.
     */
    useEffect(() => {
        const loadDesmosScript = () => {
            // If the script is already loaded, just update the state.
            if (window.Desmos) {
                setDesmosLoaded(true);
                return;
            }

            // Wait until the API key is fetched.
            if (!desmosApiKey) {
                return;
            }

            // Create and append the script element to the document head.
            const script = document.createElement('script');
            script.src = `https://www.desmos.com/api/v1.10/calculator.js?apiKey=${desmosApiKey}`;
            script.async = true;
            script.onload = () => {
                setDesmosLoaded(true);
            };
            script.onerror = (e) => {
                console.error("Failed to load Desmos API script.", e);
                setError("Failed to load Desmos API script. Check console for details.");
            };
            document.head.appendChild(script);
        };

        if (desmosApiKey && !desmosLoaded) {
            loadDesmosScript();
        }

        // Cleanup function to run when the component unmounts.
        return () => {
            if (calculatorInstanceRef.current) {
                calculatorInstanceRef.current.destroy();
            }
            const existingScript = document.querySelector(`script[src*="desmos.com/api"]`);
            if (existingScript) {
                existingScript.remove();
            }
        };
    }, [desmosApiKey, desmosLoaded]);

    /**
     * @description Effect to initialize and update the calculator with expressions.
     * This runs whenever the expressions change or after the calculator has loaded.
     * It follows a "destroy and recreate" strategy to ensure a clean state.
     */
    useEffect(() => {
        if (!desmosLoaded || !desmosApiKey || !calculatorRef.current) {
            return;
        }

        // Destroy any existing calculator instance to prevent state conflicts.
        if (calculatorInstanceRef.current) {
            calculatorInstanceRef.current.destroy();
        }

        // Create a new calculator instance and attach it to the ref.
        const calculator = window.Desmos.GraphingCalculator(calculatorRef.current, {
            keypad: true,
            expressions: true,
        });
        calculatorInstanceRef.current = calculator;
        
        // Set the expressions to be plotted on the new calculator instance.
        if (expressionsToPlot) {
            const newExpressions = expressionsToPlot.map((expr, i) => ({
                id: `eq${i}`,
                latex: expr,
            }));
            calculator.setExpressions(newExpressions);
        }

    }, [desmosLoaded, expressionsToPlot, desmosApiKey]);

    // ----------------------------------------------------------------
    // Render Logic
    // ----------------------------------------------------------------

    // If an error occurred during setup, display an error message.
    if (error) {
        return <div style={{ color: 'red', textAlign: 'center', padding: '20px' }}>{error}</div>;
    }

    // Render the container div where the calculator will be mounted.
    return (
        <div
            ref={calculatorRef}
            style={{ width: '100%', height: '100%', borderRadius: '20px' }}
        />
    );
});

export default DesmosCalculator;
