/**
 * ResetPassword.jsx
 * 
 * Renders the reset password page where users can set a new password after requesting a reset link.
 * 
 * Features:
 * - Validates that new password and confirm password match
 * - Submits reset password request to backend API using a token
 * - Displays success or error messages based on the result
 * - Redirects to login page after successful password reset
 * - Styled to match other authentication pages
 * - Modern design matching landing page theme
 * 
 * Author: Kushal Patel
 * Created: 2025-04-26
 * Last Updated: 2025-01-27
 */

// Importing necessary libraries
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';

// Import necessary icons and assets
import { CiLock } from 'react-icons/ci';
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa';
import { lightLogo } from '../../assets';

const ResetPassword = () => {
    // Get token from URL parameters and initialize navigate function
    const { token } = useParams();
    const navigate = useNavigate();

    // State variables for new password, confirm password, message, error, and UI state
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Handle Reset Password Submit
    const handleResetPassword = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setIsLoading(true);

        // Validate that new password and confirm password match
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            setIsLoading(false);
            return;
        }

        try {
            // Send a request to the API to reset the password
            const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/users/reset-password`, {
                token,
                newPassword
            });

            if (response.data.success) {
                // If successful, display a success message and redirect to login
                setMessage('Password reset successful! Redirecting to login...');
                setTimeout(() => navigate('/login'), 1500);
            } else {
                // If there is an error, display the error message
                setError(response.data.message);
            }
        } catch (err) {
            // Handle any other errors
            setError('Invalid or expired token.');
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
                            New Password
                        </h1>
                        <p className="text-white/80 text-lg font-sansation-light mb-6">
                            Create a strong password to secure your account
                        </p>
                        <div className="space-y-3 text-left">
                            <div className="flex items-center text-white/90">
                                <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
                                <span className="font-sansation-light">Choose a strong password</span>
                            </div>
                            <div className="flex items-center text-white/90">
                                <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
                                <span className="font-sansation-light">Confirm your password</span>
                            </div>
                            <div className="flex items-center text-white/90">
                                <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
                                <span className="font-sansation-light">Access your account</span>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Right Side Input Form */}
                <motion.div 
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: 'easeInOut' }}
                    className='w-1/2 h-full flex flex-col items-center justify-center px-12'>

                    {/* Reset Password Form */}
                    <form onSubmit={handleResetPassword} className='w-full max-w-md'>

                        {/* Reset Password Header */}
                        <div className='text-center mb-8'>
                            <h2 className='text-3xl font-bold text-gray-900 mb-2 font-sansation'>Reset Password</h2>
                            <p className='text-gray-600 font-sansation-light'>Enter your new password below</p>
                        </div>

                        {/* New Password Input */}
                        <div className='mb-6'>
                            <div className='relative'>
                                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                                    <CiLock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    value={newPassword}
                                    type={showNewPassword ? 'text' : 'password'}
                                    placeholder='New password'
                                    required
                                    autoComplete='new-password'
                                    onChange={e => setNewPassword(e.target.value)}
                                    className='w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm'
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword((prev) => !prev)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                >
                                    {showNewPassword ? (
                                        <FaRegEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    ) : (
                                        <FaRegEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password Input */}
                        <div className='mb-6'>
                            <div className='relative'>
                                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                                    <CiLock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    value={confirmPassword}
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    placeholder='Confirm new password'
                                    required
                                    autoComplete='new-password'
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    className='w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm'
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                >
                                    {showConfirmPassword ? (
                                        <FaRegEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    ) : (
                                        <FaRegEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Error/Success Messages */}
                        {error && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-600 text-sm font-sansation-light">{error}</p>
                            </div>
                        )}
                        {message && (
                            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                                <p className="text-green-600 text-sm font-sansation-light">{message}</p>
                            </div>
                        )}

                        {/* Reset Button */}
                        <button 
                            type='submit' 
                            disabled={isLoading}
                            className={`w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl font-sansation ${
                                isLoading ? 'cursor-not-allowed opacity-75' : ''
                            }`}
                        >
                            {isLoading ? (
                                <div className="flex justify-center items-center">
                                    <svg 
                                        className="animate-spin h-5 w-5 text-white mr-2" 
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
                                    Resetting...
                                </div>
                            ) : (
                                'Reset Password'
                            )}
                        </button>

                        {/* Back to Login */}
                        <div className="text-center mt-6">
                            <p className="text-gray-600 font-sansation-light">
                                Remember your password?{' '}
                                <a href="/login" className="text-purple-600 hover:text-purple-700 font-semibold hover:underline font-sansation">
                                    Sign in
                                </a>
                            </p>
                        </div>

                    </form>
                </motion.div>
            </div>

        </div>
    );
}

export default ResetPassword;
