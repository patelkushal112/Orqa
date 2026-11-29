/**
 * VerifyEmail.jsx
 * 
 * Handles email verification when users click the verification link from their email.
 * 
 * Features:
 * - Verifies email using token from URL
 * - Shows success or error messages
 * - Redirects to login page on success
 * - Styled to match other authentication pages
 * - Modern design matching landing page theme
 * 
 * Author: Kushal Patel
 * Created: 2025-01-26
 * Last Updated: 2025-01-27
 */

// Import necessary libraries
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';

// Import necessary icons and assets
import { lightLogo } from '../../assets';

const VerifyEmail = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (token) {
            verifyEmailToken();
        }
    }, [token]);

    const verifyEmailToken = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/users/verify-email/${token}`);
            
            if (response.data.success) {
                setMessage(response.data.message);
                // Redirect to login after 3 seconds
                setTimeout(() => navigate('/login'), 3000);
            } else {
                setError(response.data.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        /* Screen */
        <div className='w-full h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 relative overflow-hidden'>

            {/* Geometric background pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0" style={{
                backgroundImage: `
                  linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)
                `,
                backgroundSize: '20px 20px'
              }}></div>
            </div>

            {/* Logo Button */}
            <button
                onClick={() => navigate("/")}
                className="absolute top-6 left-6 flex items-center justify-center z-20"
            >
                <img src={lightLogo} alt='Logo' className='h-12' />
            </button>

            {/* Main Container */}
            <div className='w-[90vw] max-w-4xl h-[600px] bg-white/80 backdrop-blur-sm rounded-3xl flex items-center justify-between z-10 shadow-2xl border border-white/20'>
                
                {/* Left Side - Gradient Background */}
                <div className='w-1/2 h-full bg-gradient-to-br from-purple-600 via-purple-500 to-blue-600 rounded-l-3xl flex items-center justify-center relative overflow-hidden'>
                    {/* Animated background elements */}
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-blue-400/20 animate-pulse"></div>
                    <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
                    <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
                    
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1, ease: 'easeInOut' }}
                        className="relative z-10 text-center"
                    >
                        <h1 className="text-4xl font-bold text-white mb-4 font-sansation">
                            {isLoading ? 'Verifying...' : message ? 'Verification Complete!' : 'Verification Failed'}
                        </h1>
                        <p className="text-white/80 text-lg font-sansation-light mb-6">
                            {isLoading ? 'Please wait while we verify your email' : 
                             message ? 'Your email has been successfully verified' : 
                             'There was an issue verifying your email'}
                        </p>
                        <div className="space-y-3 text-left">
                            <div className="flex items-center text-white/90">
                                <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
                                <span className="font-sansation-light">Secure email verification</span>
                            </div>
                            <div className="flex items-center text-white/90">
                                <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
                                <span className="font-sansation-light">Account activation</span>
                            </div>
                            <div className="flex items-center text-white/90">
                                <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
                                <span className="font-sansation-light">Access to all features</span>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Right Side Content */}
                <motion.div 
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: 'easeInOut' }}
                    className='w-1/2 h-full flex flex-col items-center justify-center px-12'
                >
                    <div className='text-center w-full max-w-md'>
                        {/* Title */}
                        <div className='mb-8'>
                            <h2 className='text-3xl font-bold text-gray-900 mb-2 font-sansation'>
                                Email Verification
                            </h2>
                            <p className='text-gray-600 font-sansation-light'>
                                {isLoading ? 'Verifying your email address...' : 
                                 message ? 'Your account is now active!' : 
                                 'Please check your email and try again'}
                            </p>
                        </div>

                        {/* Loading Spinner or Status */}
                        {isLoading && (
                            <div className="mb-8">
                                <div className="flex justify-center">
                                    <svg 
                                        className="animate-spin h-12 w-12 text-purple-600" 
                                        xmlns="http://www.w3.org/2000/svg" 
                                        fill="none" 
                                        viewBox="0 0 24 24"
                                    >
                                        <circle 
                                            className="opacity-25" 
                                            cx="12" 
                                            cy="12" 
                                            r="10" 
                                            stroke="currentColor" 
                                            strokeWidth="4"
                                        ></circle>
                                        <path 
                                            className="opacity-75" 
                                            fill="currentColor" 
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        ></path>
                                    </svg>
                                </div>
                                <p className="text-gray-600 mt-4 font-sansation-light">Please wait...</p>
                            </div>
                        )}

                        {/* Success Message */}
                        {message && (
                            <div className="mb-8">
                                <div className="flex justify-center mb-4">
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                    <p className="text-green-600 text-sm font-sansation-light">{message}</p>
                                </div>
                                <p className="text-gray-600 mt-4 font-sansation-light">Redirecting to login page...</p>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="mb-8">
                                <div className="flex justify-center mb-4">
                                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                                        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-red-600 text-sm font-sansation-light">{error}</p>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="space-y-4">
                            {!isLoading && (
                                <button 
                                    onClick={() => navigate('/login')}
                                    className='w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl font-sansation'
                                >
                                    Go to Login
                                </button>
                            )}
                            
                            <div className="text-center">
                                <p className="text-gray-600 font-sansation-light">
                                    Need help?{' '}
                                    <a href="/contact" className="text-purple-600 hover:text-purple-700 font-semibold hover:underline font-sansation">
                                        Contact support
                                    </a>
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

        </div>
    );
}

export default VerifyEmail; 