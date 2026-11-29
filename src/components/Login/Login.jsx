/**
 * Login.jsx
 * 
 * Renders the login page where users can authenticate by providing their email and password.
 * 
 * Features:
 * - Authentication via API call to backend
 * - "Remember Me" functionality using localStorage
 * - Password visibility toggle (show/hide password)
 * - Error handling and user feedback
 * - Redirects to home page on successful login
 * - Modern design matching landing page theme
 * 
 * Author: Kushal Patel
 * Created: 2025-04-26
 * Last Updated: 2025-01-27
 */

// Importing necessary libraries 
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

// Importing necessary components and context
import { useAuth } from '../../context/AuthContext';
import GoogleSignIn from './GoogleSignIn';

// Importing necessary icons
import { CiMail, CiLock } from "react-icons/ci";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import { lightLogo } from '../../assets';

const Login = () => {
    // State variables for email, password, rememberMe, error message, and showPassword
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');
    const [isLaptopOrLarger, setIsLaptopOrLarger] = useState(true);

    // Hooks for navigation and authentication context
    const navigate = useNavigate();
    const { login } = useAuth();

    // Effect to handle screen size changes
    useEffect(() => {
        const handleResize = () => {
            setIsLaptopOrLarger(window.innerWidth >= 1024); // Tailwind 'lg' breakpoint
        };

        handleResize(); // Check on load
        window.addEventListener('resize', handleResize);

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Load saved email and rememberMe State when component mounts
    useEffect(() => {
        const savedEmail = localStorage.getItem('rememberMeEmail');
        const savedRememberMe = localStorage.getItem('rememberMeChecked');

        if (savedEmail && savedRememberMe == 'true') {
            setEmail(savedEmail);
            setRememberMe(savedRememberMe);
        }
    }, []);

    // Handle Login Submit
    const handleLogin = async (e) => {
        // Prevent default form submission
        e.preventDefault(); 
        try {
            // Attempt to login request to the API       
            const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/users/login`, {
                email,
                password,
                rememberMe,
            });
        
            if (response.data.success) {
                // If successful, store the token and user data in local storage
                localStorage.setItem('token', response.data.token);
                login(response.data.token, response.data.user);
                
                if (rememberMe) {
                    // If "Remember Me" is checked, save email and rememberMe state to local storage
                    localStorage.setItem('rememberMeEmail', email);
                    localStorage.setItem('rememberMeChecked', 'true');
                }

                // Redirect to home page
                navigate('/home');
            }
        } catch (err) {
            // Handle login errors (e.g., invalid credentials)
            if (err.response?.status === 401) {
                localStorage.removeItem('token');         
            }
            setError(err.response?.data?.message || 'Unable to sign in. Please check your credentials and try again.');
        }
    };

    return (
        <div className='relative'>
            {!isLaptopOrLarger && (
            <div className="fixed inset-0 bg-black z-50 flex items-center justify-center text-white text-center px-4">
                <div>
                <h2 className="text-2xl font-semibold mb-2">Unsupported Screen Size</h2>
                <p className="text-lg">Please use a laptop or larger screen to access this login page.</p>
                </div>
            </div>
            )}

            {/* Main Content */}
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
                                Welcome Back
                            </h1>
                            <p className="text-white/80 text-lg font-sansation-light">
                                Sign in to continue your teaching journey
                            </p>
                        </motion.div>
                    </div>
                    
                    {/* Right Side Input Form */}
                    <motion.div 
                        initial={{ opacity: 0, y: -30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, ease: 'easeInOut' }}
                        className='w-1/2 h-full flex flex-col items-center justify-center px-12'>

                        {/* Login Form */}
                        <form onSubmit={handleLogin} className='w-full max-w-md'>

                            {/* Login Header */}
                            <div className='text-center mb-8'>
                                <h2 className='text-3xl font-bold text-gray-900 mb-2 font-sansation'>Sign In</h2>
                                <p className='text-gray-600 font-sansation-light'>Enter your credentials to access your account</p>
                            </div>

                            {/* Email Input */}
                            <div className='mb-6'>
                                <div className='relative'>
                                    <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                                        <CiMail className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type='email'
                                        value={email}
                                        placeholder='Email address'
                                        required
                                        autoComplete='email'
                                        onChange={e => setEmail(e.target.value)}
                                        className='w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50'
                                    />
                                </div>
                            </div>

                            {/* Password Input */}
                            <div className='mb-6'>
                                <div className='relative'>
                                    <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                                        <CiLock className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        value={password}
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder='Password'
                                        required
                                        autoComplete='current-password'
                                        onChange={e => setPassword(e.target.value)}
                                        className='w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50'
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    >
                                        {showPassword ? (
                                            <FaRegEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                        ) : (
                                            <FaRegEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Remember Me + Forgot Password */}
                            <div className='flex justify-between items-center mb-6'>
                                <div className='flex items-center'>
                                    <input
                                        type='checkbox'
                                        id='rememberMe'
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className='h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded'
                                    />
                                    <label htmlFor="rememberMe" className="ml-2 text-sm text-gray-700 font-sansation-light">
                                        Remember me
                                    </label>
                                </div>
                                <a href="/forgot-password" className="text-sm text-purple-600 hover:text-purple-700 font-sansation-light hover:underline">
                                    Forgot password?
                                </a>
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-red-600 text-sm font-sansation-light">{error}</p>
                                </div>
                            )}

                            {/* Login Button */}
                            <button 
                                type='submit' 
                                className='w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl font-sansation'
                            >
                                Sign In
                            </button>

                            {/* Divider */}
                            <div className="my-6 flex items-center">
                                <div className="flex-1 border-t border-gray-300"></div>
                                <span className="px-3 text-gray-500 text-sm font-sansation-light">or</span>
                                <div className="flex-1 border-t border-gray-300"></div>
                            </div>

                            {/* Google Sign In */}
                            <GoogleSignIn 
                                onSuccess={(token, user) => {
                                    login(token, user);
                                    navigate('/home');
                                }}
                                onError={(error) => setError(error)}
                            />

                            {/* Sign Up Link */}
                            <div className="text-center mt-6">
                                <p className="text-gray-600 font-sansation-light">
                                    Don't have an account?{' '}
                                    <a href="/register" className="text-purple-600 hover:text-purple-700 font-semibold hover:underline font-sansation">
                                        Sign up
                                    </a>
                                </p>
                            </div>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

export default Login;