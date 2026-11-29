/**
 * Register.jsx
 * 
 * Renders the registration page where users can create a new account.
 * 
 * Features:
 * - Validates email domain must contain "epsb"
 * - Sends user registration info to backend API
 * - Displays loading spinner during API request
 * - Shows error or confirmation messages
 * - Redirects to login page upon successful registration
 * - Modern design matching landing page theme
 * 
 * Author: Kushal Patel
 * Created: 2025-04-26
 * Last Updated: 2025-01-27
 */

// Import necessary libraries
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Import necessary components and context
import { motion } from 'framer-motion';
import GoogleSignIn from './GoogleSignIn';
import { useAuth } from '../../context/AuthContext';

// Import necessary assets
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { CiMail, CiLock, CiUser, CiCalendar } from 'react-icons/ci';
import { lightLogo } from '../../assets';

const Register = () => {
    // State variables for form inputs, error messages, and loading state
    const [showPassword, setShowPassword] = useState(false);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [birthDateInputType, setBirthDateInputType] = useState('text');
    const [sex, setSex] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [isLaptopOrLarger, setIsLaptopOrLarger] = useState(true);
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

    // Handle Register Submit
    const handleRegister = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Email domain validation (must contain "epsb")
        const emailParts = email.split('@');
        const domain = emailParts[emailParts.length - 1].toLowerCase();
        // if (!domain.includes('@epsb.ca')) {
        //     setError('Email domain not supported');
        //     setIsLoading(false);
        //     return;
        // }

        try {
            // Send a request to the API to register the user
            const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/users/register`, {
                firstName,
                lastName,
                birthDate,
                sex,
                email,
                password,
            });

            if (response.data.success) {
                // Show success message about email verification
                setError(''); // Clear any previous errors
                setMessage(response.data.message);
                
                // Clear form fields
                setFirstName('');
                setLastName('');
                setBirthDate('');
                setSex('');
                setEmail('');
                setPassword('');
            } else {
                // If there is an error, display the error message
                setError(response.data.message);
            }
        } catch (err) {
            // Handle axios errors with proper error messages
            if (err.response && err.response.data) {
                // Server returned an error response
                setError(err.response.data.message || 'Registration failed. Please try again.');
            } else if (err.request) {
                // Network error
                setError('Network error. Please check your connection and try again.');
            } else {
                // Other errors
                setError('An error occurred. Please try again.');
            }
            console.log(err);
        } finally {
            setIsLoading(false);
        }
    }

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
            {/* Screen */}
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
            <div className='w-[95vw] max-w-6xl h-[700px] bg-white/80 backdrop-blur-sm rounded-3xl flex items-center justify-between z-10 shadow-2xl border border-white/20'>
                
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
                            Join Orqa
                        </h1>
                        <p className="text-white/80 text-lg font-sansation-light mb-6">
                            Start your journey to revolutionize teaching
                        </p>
                        <div className="space-y-3 text-left">
                            <div className="flex items-center text-white/90">
                                <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
                                <span className="font-sansation-light">AI-powered question generation</span>
                            </div>
                            <div className="flex items-center text-white/90">
                                <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
                                <span className="font-sansation-light">Interactive graphing tools</span>
                            </div>
                            <div className="flex items-center text-white/90">
                                <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
                                <span className="font-sansation-light">Automatic grading & feedback</span>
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

                    {/* Register Form */}
                    <form onSubmit={handleRegister} className='w-full max-w-md'>

                        {/* Register Header */}
                        <div className='text-center mb-8'>
                            <h2 className='text-3xl font-bold text-gray-900 mb-2 font-sansation'>Create Account</h2>
                            <p className='text-gray-600 font-sansation-light'>Join thousands of teachers using Orqa</p>
                        </div>
                        
                        {/* Name Fields */}
                        <div className='grid grid-cols-2 gap-4 mb-6'>
                            <div className='relative'>
                                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                                    <CiUser className="h-5 w-5 text-gray-400" />
                                </div>
                                <input 
                                    type='text'
                                    placeholder='First Name'
                                    required
                                    autoComplete='given-name'
                                    value={firstName}
                                    onChange={e => setFirstName(e.target.value)}
                                    className='w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50'
                                />
                            </div>
                            <div className='relative'>
                                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                                    <CiUser className="h-5 w-5 text-gray-400" />
                                </div>
                                <input 
                                    type='text'
                                    placeholder='Last Name'
                                    required
                                    autoComplete='family-name'
                                    value={lastName}
                                    onChange={e => setLastName(e.target.value)}
                                    className='w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50'
                                />
                            </div>
                        </div>

                        {/* Birth Date + Sex */}
                        <div className='grid grid-cols-2 gap-4 mb-6'>
                            <div className='relative'>
                                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                                    <CiCalendar className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type={birthDateInputType}
                                    value={birthDate}
                                    onChange={(e) => setBirthDate(e.target.value)}
                                    placeholder="Birth Date"
                                    autoComplete='bday'
                                    onFocus={() => setBirthDateInputType('date')}
                                    onBlur={() => { if (!birthDate) setBirthDateInputType('text'); }}
                                    required
                                    className='w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50'
                                />
                            </div>
                            <select
                                value={sex}
                                required
                                onChange={e => setSex(e.target.value)}
                                className={`w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50 ${sex === '' ? 'text-gray-400' : 'text-gray-900'}`}
                            >
                                <option value="" disabled className='text-gray-400'>Select Gender</option>
                                <option value="Male" className="text-gray-900">Male</option>
                                <option value="Female" className="text-gray-900">Female</option>
                                <option value="Other" className="text-gray-900">Other</option>
                            </select>
                        </div>

                        {/* Email */}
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
                                    onChange={e => {
                                        setEmail(e.target.value);
                                        setError('');
                                    }}
                                    className='w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50'
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className='mb-6'>
                            <div className='relative'>
                                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                                    <CiLock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'} 
                                    value={password}
                                    placeholder='Password'
                                    required
                                    autoComplete='new-password'
                                    onChange={e => setPassword(e.target.value)}
                                    className='w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50'
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                >
                                    {showPassword ? (
                                        <FaRegEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-600"/>
                                    ) : (
                                        <FaRegEye className="h-5 w-5 text-gray-400 hover:text-gray-600"/>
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

                        {/* Register Button */}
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
                                    Creating account...
                                </div>
                            ) : (
                                'Create Account'
                            )}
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

                        {/* Login Link */}
                        <div className="text-center mt-6">
                            <p className="text-gray-600 font-sansation-light">
                                Already have an account?{' '}
                                <a href="/login" className="text-purple-600 hover:text-purple-700 font-semibold hover:underline font-sansation">
                                    Sign in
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

export default Register;