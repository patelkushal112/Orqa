import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiArrowRight, FiArrowLeft, FiCheck, FiX, FiBookOpen, FiHome, FiUser } from 'react-icons/fi';

const OnboardingQuestionnaire = () => {
    const navigate = useNavigate();
    const { user, setUser } = useAuth();
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const [formData, setFormData] = useState({
        institution: {
            name: '',
            type: '',
            role: ''
        },
        coursesTaught: [{
            name: '',
            subject: '',
            level: '',
            description: ''
        }],
        teachingPreferences: {
            preferredTeachingStyle: '',
            challengeAreas: '',
            toolsUsed: ''
        }
    });

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => {
            setMessage({ text: '', type: '' });
        }, 3000);
    };

    const handleInputChange = (section, field, value, index = null) => {
        setFormData(prev => {
            if (index !== null && Array.isArray(prev[section])) {
                const newArray = [...prev[section]];
                newArray[index] = { ...newArray[index], [field]: value };
                return { ...prev, [section]: newArray };
            } else if (section === 'institution') {
                return {
                    ...prev,
                    institution: { ...prev.institution, [field]: value }
                };
            } else if (section === 'teachingPreferences') {
                return {
                    ...prev,
                    teachingPreferences: {
                        ...prev.teachingPreferences,
                        [field]: value
                    }
                };
            }
            return { ...prev, [section]: { ...prev[section], [field]: value } };
        });
    };

    const addCourse = () => {
        setFormData(prev => ({
            ...prev,
            coursesTaught: [
                ...prev.coursesTaught,
                { name: '', subject: '', level: '', description: '' }
            ]
        }));
    };

    const removeCourse = (index) => {
        setFormData(prev => ({
            ...prev,
            coursesTaught: prev.coursesTaught.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/onboarding`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    institution: formData.institution,
                    coursesTaught: formData.coursesTaught,
                    teachingPreferences: {
                        preferredTeachingStyle: formData.teachingPreferences.preferredTeachingStyle,
                        challengeAreas: formData.teachingPreferences.challengeAreas.split(',').map(item => item.trim()).filter(item => item),
                        toolsUsed: formData.teachingPreferences.toolsUsed.split(',').map(item => item.trim()).filter(item => item)
                    },
                    onboardingCompleted: true
                }),
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Onboarding completed successfully!', 'success');
                setUser({ ...user, ...data.user });
                setTimeout(() => {
                    navigate('/home');
                }, 1500);
            } else {
                showMessage(data.message || 'Failed to save onboarding information.', 'error');
            }
        } catch (error) {
            showMessage('An error occurred. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const steps = [
        {
            title: 'Institution Information',
            icon: FiHome,
            component: (
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Institution Name
                        </label>
                        <input
                            type="text"
                            value={formData.institution.name}
                            onChange={(e) => handleInputChange('institution', 'name', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                            placeholder="Enter your institution's name"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Institution Type
                        </label>
                        <select
                            value={formData.institution.type}
                            onChange={(e) => handleInputChange('institution', 'type', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                        >
                            <option value="">Select institution type...</option>
                            <option value="university">University</option>
                            <option value="high_school">High School</option>
                            <option value="middle_school">Middle School</option>
                            <option value="elementary_school">Elementary School</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Your Role
                        </label>
                        <select
                            value={formData.institution.role}
                            onChange={(e) => handleInputChange('institution', 'role', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                        >
                            <option value="">Select your role...</option>
                            <option value="professor">Professor</option>
                            <option value="teacher">Teacher</option>
                            <option value="teaching_assistant">Teaching Assistant</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>
            )
        },
        {
            title: 'Courses Information',
            icon: FiBookOpen,
            component: (
                <div className="space-y-6">
                    {formData.coursesTaught.map((course, index) => (
                        <div key={index} className="p-4 bg-gray-50 rounded-xl space-y-4">
                            <div className="flex justify-between items-center">
                                <h4 className="text-lg font-medium text-gray-900">Course {index + 1}</h4>
                                {index > 0 && (
                                    <button
                                        onClick={() => removeCourse(index)}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        <FiX className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Course Name
                                    </label>
                                    <input
                                        type="text"
                                        value={course.name}
                                        onChange={(e) => handleInputChange('coursesTaught', 'name', e.target.value, index)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                        placeholder="e.g., Calculus I"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Subject
                                    </label>
                                    <input
                                        type="text"
                                        value={course.subject}
                                        onChange={(e) => handleInputChange('coursesTaught', 'subject', e.target.value, index)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                        placeholder="e.g., Mathematics"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Level
                                    </label>
                                    <input
                                        type="text"
                                        value={course.level}
                                        onChange={(e) => handleInputChange('coursesTaught', 'level', e.target.value, index)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                        placeholder="e.g., Introductory, Advanced"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <input
                                        type="text"
                                        value={course.description}
                                        onChange={(e) => handleInputChange('coursesTaught', 'description', e.target.value, index)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                                        placeholder="Brief description of the course"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                    <button
                        onClick={addCourse}
                        className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:text-[#9f76ff] hover:border-[#9f76ff] transition-colors"
                    >
                        + Add Another Course
                    </button>
                </div>
            )
        },
        {
            title: 'Teaching Preferences',
            icon: FiUser,
            component: (
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Preferred Teaching Style
                        </label>
                        <input
                            type="text"
                            value={formData.teachingPreferences.preferredTeachingStyle}
                            onChange={(e) => handleInputChange('teachingPreferences', 'preferredTeachingStyle', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                            placeholder="e.g., Interactive, Lecture-based, Project-based"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Challenge Areas (comma-separated)
                        </label>
                        <input
                            type="text"
                            value={formData.teachingPreferences.challengeAreas}
                            onChange={(e) => handleInputChange('teachingPreferences', 'challengeAreas', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                            placeholder="e.g., Student engagement, Time management, Assessment design"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tools Used (comma-separated)
                        </label>
                        <input
                            type="text"
                            value={formData.teachingPreferences.toolsUsed}
                            onChange={(e) => handleInputChange('teachingPreferences', 'toolsUsed', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#9f76ff]/20 focus:border-[#9f76ff]"
                            placeholder="e.g., LMS, Digital whiteboards, Online quizzes"
                        />
                    </div>
                </div>
            )
        }
    ];

    const isStepValid = () => {
        switch (currentStep) {
            case 0:
                return formData.institution.name && formData.institution.type && formData.institution.role;
            case 1:
                return formData.coursesTaught.length > 0 && formData.coursesTaught.every(course => 
                    course.name && course.subject && course.level
                );
            case 2:
                return formData.teachingPreferences.preferredTeachingStyle &&
                    formData.teachingPreferences.challengeAreas.trim().length > 0 &&
                    formData.teachingPreferences.toolsUsed.trim().length > 0;
            default:
                return false;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">Welcome to Orqa!</h2>
                    <p className="mt-2 text-gray-600">
                        Let's personalize your experience to help you get the most out of our platform.
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="mb-8">
                    <div className="flex items-center justify-center space-x-4">
                        {steps.map((step, index) => (
                            <div key={index} className="flex items-center">
                                {index > 0 && (
                                    <div className={`h-1 w-12 ${
                                        index <= currentStep ? 'bg-[#9f76ff]' : 'bg-gray-200'
                                    }`} />
                                )}
                                <div className={`
                                    w-10 h-10 rounded-full flex items-center justify-center
                                    ${index === currentStep
                                        ? 'bg-[#9f76ff] text-white'
                                        : index < currentStep
                                            ? 'bg-green-500 text-white'
                                            : 'bg-gray-200 text-gray-500'
                                    }
                                `}>
                                    {index < currentStep ? (
                                        <FiCheck className="w-5 h-5" />
                                    ) : (
                                        <step.icon className="w-5 h-5" />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="text-center mt-4">
                        <h3 className="text-lg font-semibold text-gray-900">
                            {steps[currentStep].title}
                        </h3>
                    </div>
                </div>

                {/* Form Content */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
                    {steps[currentStep].component}
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between">
                    <button
                        onClick={() => setCurrentStep(prev => prev - 1)}
                        disabled={currentStep === 0}
                        className={`
                            flex items-center px-6 py-3 rounded-xl font-medium
                            ${currentStep === 0
                                ? 'opacity-0 cursor-default'
                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                            }
                        `}
                    >
                        <FiArrowLeft className="w-5 h-5 mr-2" />
                        Back
                    </button>
                    <button
                        onClick={() => {
                            if (currentStep === steps.length - 1) {
                                handleSubmit();
                            } else {
                                setCurrentStep(prev => prev + 1);
                            }
                        }}
                        disabled={!isStepValid() || isLoading}
                        className={`
                            flex items-center px-6 py-3 bg-gradient-to-r from-[#9f76ff] to-[#8b65e6]
                            text-white rounded-xl font-medium hover:from-[#8b65e6] hover:to-[#7f5bd1]
                            transition-all duration-200 ease-out transform hover:scale-105
                            disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                        `}
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Saving...
                            </>
                        ) : (
                            <>
                                {currentStep === steps.length - 1 ? 'Complete' : 'Next'}
                                <FiArrowRight className="w-5 h-5 ml-2" />
                            </>
                        )}
                    </button>
                </div>

                {/* Message Display */}
                {message.text && (
                    <div className={`
                        mt-4 p-4 rounded-xl border animate-fade-in
                        ${message.type === 'success'
                            ? 'bg-green-50 border-green-200 text-green-800'
                            : 'bg-red-50 border-red-200 text-red-800'
                        }
                    `}>
                        <div className="flex items-center">
                            {message.type === 'success' ?
                                <FiCheck className="w-5 h-5 mr-2" /> :
                                <FiX className="w-5 h-5 mr-2" />
                            }
                            <span className="font-medium">{message.text}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OnboardingQuestionnaire;
