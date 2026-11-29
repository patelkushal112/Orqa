import { body, param, query, validationResult } from 'express-validator';
import mongoose from 'mongoose';

// Middleware to handle validation errors
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Get the first error message as the main message
    const firstError = errors.array()[0];
    const mainMessage = firstError.msg;
    
    // If there are multiple errors, append count
    const errorCount = errors.array().length;
    const message = errorCount > 1 
      ? `${mainMessage} (and ${errorCount - 1} other error${errorCount > 2 ? 's' : ''})`
      : mainMessage;
    
    return res.status(400).json({
      success: false,
      message: message,
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// Common validation rules
const commonValidations = {
  // MongoDB ObjectId validation
  mongoId: (field) => param(field).custom((value) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
      throw new Error(`${field} must be a valid MongoDB ObjectId`);
    }
    return true;
  }),

  // Email validation
  email: (field = 'email') => body(field)
    .isEmail()
    .withMessage(`${field} must be a valid email address`)
    .normalizeEmail(),

  // Password validation
  password: (field = 'password') => body(field)
    .isLength({ min: 6 })
    .withMessage(`${field} must be at least 6 characters long`)
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(`${field} must contain at least one uppercase letter, one lowercase letter, and one number`),

  // Name validation
  name: (field) => body(field)
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage(`${field} must be between 1 and 50 characters`)
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage(`${field} can only contain letters, spaces, hyphens, and apostrophes`),

  // Birth date validation (must be a valid date and imply age between 13 and 120)
  birthDate: () => body('birthDate')
    .isISO8601().withMessage('birthDate must be a valid ISO 8601 date')
    .custom((value) => {
      const birth = new Date(value);
      const today = new Date();
      const minAge = 13;
      const maxAge = 120;
      const age = today.getFullYear() - birth.getFullYear() - ((today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) ? 1 : 0);
      if (age < minAge || age > maxAge) {
        throw new Error('Age must be between 13 and 120');
      }
      return true;
    }),

  // Sex validation
  sex: () => body('sex')
    .custom((value) => {
      if (value && value.trim().length > 0) {
        const validSexValues = ['male', 'female', 'other', 'prefer-not-to-say'];
        const normalizedValue = value.trim().toLowerCase();
        if (!validSexValues.includes(normalizedValue)) {
          throw new Error('Sex must be one of: male, female, other, prefer-not-to-say');
        }
      }
      return true;
    }),

  // Course name validation
  courseName: () => body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Course name must be between 1 and 100 characters'),

  // Quiz title validation
  quizTitle: () => body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Quiz title must be between 1 and 200 characters'),

  // Quiz description validation
  quizDescription: () => body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Quiz description must be less than 1000 characters'),

  // Chat message validation
  chatMessage: () => body('message')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Message must be between 1 and 5000 characters'),

  // File validation
  fileValidation: () => body('file')
    .custom((value, { req }) => {
      if (!req.file) {
        throw new Error('File is required');
      }
      return true;
    }),

  // Optional file validation
  optionalFileValidation: () => body('file')
    .optional()
    .custom((value, { req }) => {
      if (req.file) {
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif'];
        if (!allowedTypes.includes(req.file.mimetype)) {
          throw new Error('File must be a PDF or image (JPEG, PNG, GIF)');
        }
        if (req.file.size > 10 * 1024 * 1024) { // 10MB
          throw new Error('File size must be less than 10MB');
        }
      }
      return true;
    }),

  // Pagination validation
  pagination: () => [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
  ]
};

// Specific validation schemas for different endpoints
export const authValidations = {
  // Register user validation
  register: [
    commonValidations.name('firstName'),
    commonValidations.name('lastName'),
    commonValidations.birthDate(),
    commonValidations.sex(),
    commonValidations.email(),
    commonValidations.password(),
    handleValidationErrors
  ],

  // Login validation
  login: [
    commonValidations.email(),
    body('password').notEmpty().withMessage('Password is required'),
    handleValidationErrors
  ],

  // Forgot password validation
  forgotPassword: [
    commonValidations.email(),
    handleValidationErrors
  ],

  // Reset password validation
  resetPassword: [
    body('token').notEmpty().withMessage('Reset token is required'),
    commonValidations.password(),
    handleValidationErrors
  ],

  // Resend verification validation
  resendVerification: [
    commonValidations.email(),
    handleValidationErrors
  ],

  // Update user validation
  updateUser: [
    body('firstName').optional().custom((value) => {
      if (value && value.trim().length > 0) {
        if (value.trim().length < 1 || value.trim().length > 50) {
          throw new Error('firstName must be between 1 and 50 characters');
        }
        if (!/^[a-zA-Z\s'-]+$/.test(value.trim())) {
          throw new Error('firstName can only contain letters, spaces, hyphens, and apostrophes');
        }
      }
      return true;
    }),
    body('lastName').optional().custom((value) => {
      if (value && value.trim().length > 0) {
        if (value.trim().length < 1 || value.trim().length > 50) {
          throw new Error('lastName must be between 1 and 50 characters');
        }
        if (!/^[a-zA-Z\s'-]+$/.test(value.trim())) {
          throw new Error('lastName can only contain letters, spaces, hyphens, and apostrophes');
        }
      }
      return true;
    }),
    body('email').optional().custom((value) => {
      if (value && value.trim().length > 0) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value.trim())) {
          throw new Error('email must be a valid email address');
        }
      }
      return true;
    }),
    body('birthDate').optional().custom((value) => {
      if (value !== undefined && value !== null && value !== '') {
        if (isNaN(Date.parse(value))) {
          throw new Error('birthDate must be a valid date');
        }
        const birth = new Date(value);
        const today = new Date();
        const age = today.getFullYear() - birth.getFullYear() - ((today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) ? 1 : 0);
        if (age < 13 || age > 120) {
          throw new Error('Age must be between 13 and 120');
        }
      }
      return true;
    }),
    body('sex').optional().custom((value) => {
      if (value && value.trim().length > 0) {
        const validSexValues = ['male', 'female', 'other', 'prefer-not-to-say'];
        const normalizedValue = value.trim().toLowerCase();
        if (!validSexValues.includes(normalizedValue)) {
          throw new Error('Sex must be one of: male, female, other, prefer-not-to-say');
        }
      }
      return true;
    }),
    handleValidationErrors
  ],

  // Change password validation
  changePassword: [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    commonValidations.password('newPassword'),
    handleValidationErrors
  ]
};

export const courseValidations = {
  // Create course validation
  createCourse: [
    commonValidations.courseName(),
    handleValidationErrors
  ],

  // Update course validation
  updateCourse: [
    commonValidations.mongoId('id'),
    commonValidations.courseName().optional(),
    handleValidationErrors
  ],

  // Get course validation
  getCourse: [
    commonValidations.mongoId('id'),
    handleValidationErrors
  ],

  // Delete course validation
  deleteCourse: [
    commonValidations.mongoId('id'),
    handleValidationErrors
  ],

  // Create quiz validation
  createQuiz: [
    commonValidations.mongoId('courseId'),
    commonValidations.quizTitle(),
    commonValidations.quizDescription(),
    handleValidationErrors
  ],

  // Update quiz validation
  updateQuiz: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('quizId'),
    commonValidations.quizTitle().optional(),
    commonValidations.quizDescription().optional(),
    handleValidationErrors
  ],

  // Get quiz validation
  getQuiz: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('quizId'),
    handleValidationErrors
  ],

  // Delete quiz validation
  deleteQuiz: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('quizId'),
    handleValidationErrors
  ],

  // Copy quiz validation
  copyQuiz: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('quizId'),
    handleValidationErrors
  ],

  // Add collaborator validation
  addCollaborator: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('quizId'),
    body('email').isEmail().withMessage('Valid email is required for collaborator'),
    handleValidationErrors
  ],

  // Remove collaborator validation
  removeCollaborator: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('quizId'),
    commonValidations.mongoId('userId'),
    handleValidationErrors
  ],

  // Upload curriculum validation
  uploadCurriculum: [
    commonValidations.mongoId('courseId'),
    commonValidations.fileValidation(),
    handleValidationErrors
  ],

  // Get curriculum files validation
  getCurriculumFiles: [
    commonValidations.mongoId('courseId'),
    ...commonValidations.pagination(),
    handleValidationErrors
  ],

  // Download curriculum validation
  downloadCurriculum: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('fileId'),
    handleValidationErrors
  ],

  // Delete curriculum validation
  deleteCurriculum: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('fileId'),
    handleValidationErrors
  ],

  // Upload graded file validation
  uploadGradedFile: [
    commonValidations.mongoId('courseId'),
    commonValidations.fileValidation(),
    handleValidationErrors
  ],

  // Get graded files validation
  getGradedFiles: [
    commonValidations.mongoId('courseId'),
    ...commonValidations.pagination(),
    handleValidationErrors
  ],

  // Get graded file validation
  getGradedFile: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('fileId'),
    handleValidationErrors
  ],

  // Delete graded file validation
  deleteGradedFile: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('fileId'),
    handleValidationErrors
  ],

  // Download graded file validation
  downloadGradedFile: [
    commonValidations.mongoId('courseId'),
    commonValidations.mongoId('fileId'),
    handleValidationErrors
  ]
};

export const chatValidations = {
  // Chat message validation
  chat: [
    body('message')
      .trim()
      .isLength({ min: 1, max: 5000 })
      .withMessage('Message must be between 1 and 5000 characters'),
    body('quizId')
      .optional()
      .custom((value) => {
        if (value && !mongoose.Types.ObjectId.isValid(value)) {
          throw new Error('Quiz ID must be a valid MongoDB ObjectId');
        }
        return true;
      }),
    handleValidationErrors
  ],

  // Get chat history validation
  getChatHistory: [
    commonValidations.mongoId('quizId'),
    handleValidationErrors
  ],

  // Save chat message validation
  saveChatMessage: [
    commonValidations.mongoId('quizId'),
    commonValidations.chatMessage(),
    handleValidationErrors
  ],

  // Transfer chat messages validation
  transferChatMessages: [
    body('tempId').notEmpty().withMessage('Temporary ID is required'),
    body('realQuizId')
      .notEmpty()
      .withMessage('Real quiz ID is required')
      .custom((value) => {
        if (!mongoose.Types.ObjectId.isValid(value)) {
          throw new Error('Real quiz ID must be a valid MongoDB ObjectId');
        }
        return true;
      }),
    handleValidationErrors
  ],

  // Chat with file validation
  chatWithFile: [
    commonValidations.chatMessage(),
    commonValidations.optionalFileValidation(),
    handleValidationErrors
  ]
};

export const graphValidations = {
  // Generate graph equations validation
  generateGraphEquations: [
    body('question')
      .trim()
      .isLength({ min: 1, max: 1000 })
      .withMessage('Question must be between 1 and 1000 characters'),
    handleValidationErrors
  ]
};

export const pdfValidations = {
  // Generate PDF validation
  generatePdf: [
    body('questions')
      .isArray({ min: 1 })
      .withMessage('Questions array is required and must not be empty'),
    body('questions.*.question')
      .notEmpty()
      .withMessage('Each question must have content'),
    body('title')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title must be less than 200 characters'),
    body('spacings')
      .optional()
      .isObject()
      .withMessage('Spacings must be an object'),
    body('base64Images')
      .optional()
      .isArray()
      .withMessage('Base64 images must be an array'),
    handleValidationErrors
  ],

  // Generate solution key validation
  generateSolutionKey: [
    body('questions')
      .isArray({ min: 1 })
      .withMessage('Questions array is required and must not be empty'),
    body('questions.*.question')
      .notEmpty()
      .withMessage('Each question must have content'),
    body('title')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title must be less than 200 characters'),
    body('spacings')
      .optional()
      .isObject()
      .withMessage('Spacings must be an object'),
    body('base64Images')
      .optional()
      .isArray()
      .withMessage('Base64 images must be an array'),
    handleValidationErrors
  ]
};

export const subscriptionValidations = {
  // Upgrade subscription validation
  upgradeSubscription: [
    body('planId')
      .notEmpty()
      .withMessage('Plan ID is required'),
    body('paymentMethodId')
      .optional()
      .isString()
      .withMessage('Payment method ID must be a string'),
    handleValidationErrors
  ],

  // Reset user usage validation (admin)
  resetUserUsage: [
    commonValidations.mongoId('userId'),
    handleValidationErrors
  ],

  // Bulk subscription status validation
  getBulkSubscriptionStatus: [
    body('userIds')
      .isArray({ min: 1 })
      .withMessage('User IDs array is required'),
    body('userIds.*')
      .custom((value) => {
        if (!mongoose.Types.ObjectId.isValid(value)) {
          throw new Error('All user IDs must be valid MongoDB ObjectIds');
        }
        return true;
      }),
    handleValidationErrors
  ]
};

export const usageValidations = {
  // Check action limit validation
  checkActionLimit: [
    body('action')
      .notEmpty()
      .withMessage('Action is required'),
    body('action')
      .isIn(['coursesCreated', 'curriculumUploadsThisMonth', 'fileUploadsThisMonth', 'chatRequestsThisMonth'])
      .withMessage('Invalid action type'),
    handleValidationErrors
  ],

  // Get usage history validation
  getUserUsageHistory: [
    ...commonValidations.pagination(),
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    handleValidationErrors
  ]
};

// Export all validations for easy access
export default {
  authValidations,
  courseValidations,
  chatValidations,
  graphValidations,
  pdfValidations,
  subscriptionValidations,
  usageValidations,
  handleValidationErrors
};
