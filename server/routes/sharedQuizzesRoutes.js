import express from 'express';
import { protect } from '../middleware/auth.js';
import { getSharedQuizzes } from '../controllers/quizController.js';

const router = express.Router();

// @desc    Get all quizzes shared with the current user across all courses.
//          This route provides a centralized way to see all quizzes a user
//          has been invited to collaborate on, regardless of the course.
// @route   GET /api/shared-quizzes
// @access  Private
router.get('/', protect, getSharedQuizzes);

export default router; 