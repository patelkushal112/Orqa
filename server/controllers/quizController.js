import Quiz from '../models/Quiz.js';
import Course from '../models/Course.js';
import QuizQuestion from '../models/QuizQuestion.js';
import Question from '../models/Question.js';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { SubscriptionUtils } from '../config/subscriptionPlans.js';

export const createQuiz = async (req, res) => {
    try {
      const { title, pdfSettings, questions: frontendQuestions, unit } = req.body;
      const courseId = req.params.courseId;
  
      // Create quiz questions with proper handling for blanks
      const quizQuestions = await Promise.all(
        frontendQuestions.map(q => {
          // For blank questions (no originalQuestion)
          const baseQuestion = {
            grade: q.grade || 10, // Default to grade 10
            level: q.level || 1,
            subject: q.subject || 'Mathematics',
            chapter: q.chapter || 'General',
            question: q.question || 'New Question',
            choices: q.choices || [],
            answer: q.answer || '',
            steps: q.steps || 1,
            answerIndex: q.answerIndex ?? -1,
            flags: q.flags || [],
            solution: q.solution || '',
            type: q.choices?.length ? 'MC' : (q.type === 'NR' || q.questionType === 'NR' ? 'NR' : 'WR')
          };
  
          // Only include originalQuestion if it exists
          return QuizQuestion.create({
            ...baseQuestion,
            ...(q.originalQuestion && mongoose.Types.ObjectId.isValid(q.originalQuestion) && {
              originalQuestion: q.originalQuestion
            })
          });
        })
      );
  
      const quiz = new Quiz({
        title,
        pdfSettings: pdfSettings || {},
        unit,
        course: courseId,
        questions: quizQuestions.map(q => q._id),
        owner: req.user._id,
        collaborators: [],
        lastEditedBy: req.user._id
      });
  
      const savedQuiz = await quiz.save();
      
      await Course.findByIdAndUpdate(courseId, {
        $addToSet: { quizzes: savedQuiz._id }
      });
  
      res.status(201).json(savedQuiz);
    } catch (error) {
        console.log(error);
      res.status(409).json({ 
        message: error.message,
        details: error.errors 
      });
    }
  };

// @desc    Get all quizzes for a course, including owned and shared
// @route   GET /api/courses/:courseId/quizzes
// @access  Private
export const getQuizzesByCourse = async (req, res) => {
    try {
      // First, fetch all quizzes within the course that the current user owns.
      const ownedQuizzes = await Quiz.find({ 
        course: req.params.courseId,
        owner: req.user._id 
      })
        .select('title questions updatedAt unit owner createdAt lastEditedBy')
        .populate('owner', 'firstName lastName email')
        .populate('lastEditedBy', 'firstName lastName email')
        .sort({ updatedAt: -1 });

      // Then, fetch all quizzes in this course that have been shared with the user.
      // The user's `sharedQuizzes` array stores IDs of all quizzes they collaborate on.
      let sharedQuizzes = [];
      const sharedQuizIds = req.user.sharedQuizzes;

      // Obtain the quizzes using the IDs, ensuring the list is valid.
      if (sharedQuizIds && sharedQuizIds.length > 0) {
        sharedQuizzes = await Quiz.find({ 
          _id: { $in: sharedQuizIds }, // Find quizzes whose IDs are in the user's shared list
          course: req.params.courseId, // And are part of the current course
        })
          .select('title questions updatedAt unit owner createdAt lastEditedBy')
          .populate('owner', 'firstName lastName email')
          .populate('lastEditedBy', 'firstName lastName email')
          .sort({ updatedAt: -1 });
      }

      // Differentiate between owned and shared quizzes by adding a `userRole` field.
      // This helps the frontend display appropriate controls (e.g., delete button for owners).
      const ownedWithRole = ownedQuizzes.map(quiz => ({
        ...quiz.toObject(),
        userRole: 'owner'
      }));

      const sharedWithRole = sharedQuizzes.map(quiz => ({
        ...quiz.toObject(),
        userRole: 'collaborator'
      }));

      // Combine both lists and sort them by the last update time to show the most recent first.
      const allQuizzes = [...ownedWithRole, ...sharedWithRole].sort((a, b) => 
        new Date(b.updatedAt) - new Date(a.updatedAt)
      );

      res.json(allQuizzes);
    } catch (error) {
      console.error("Error in getQuizzesByCourse:", error);
      res.status(500).json({ error: 'Something went wrong. Please try again.', details: error.message });
    }
  };


export const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.quizId,
      course: req.params.courseId,
    })
      .populate({ path: 'questions', model: 'QuizQuestion' })
      .populate('owner', 'firstName lastName email profilePictureBase64')
      .populate('lastEditedBy', 'firstName lastName email profilePictureBase64')
      .populate('collaborators', 'firstName lastName email profilePictureBase64')
      .lean();

    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    // Determine the current user's role for this quiz to manage permissions on the frontend.
    // A user can be an 'owner', a 'collaborator', or a 'viewer' (by default, not yet implemented).
    let userRole = 'viewer'; // default role
    if (quiz.owner._id.toString() === req.user._id.toString()) {
      userRole = 'owner';
    } else if (quiz.collaborators.some(collab => collab._id.toString() === req.user._id.toString())) {
      userRole = 'collaborator';
    }

    res.json({ ...quiz, userRole });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateQuiz = async (req, res) => {
    try {
      const { title, pdfSettings, questions: frontendQuestions, unit } = req.body;
      const { courseId, quizId } = req.params;
  
      const currentQuiz = await Quiz.findById(quizId);
      if (!currentQuiz) return res.status(404).json({ error: 'The quiz you\'re looking for doesn\'t exist or has been removed.' });
  
      // Delete existing questions
      await QuizQuestion.deleteMany({ _id: { $in: currentQuiz.questions } });
  
      // Create new questions with proper blank handling
      const newQuestions = await Promise.all(
        frontendQuestions.map(q => {
          // Base question with defaults
          const baseQuestion = {
            grade: q.grade || 10,
            level: q.level || 1,
            subject: q.subject || 'Mathematics',
            chapter: q.chapter || 'General',
            question: q.question || 'New Question',
            choices: q.choices || [],
            answer: q.answer || '',
            steps: q.steps || 1,
            answerIndex: q.answerIndex ?? (q.choices?.includes(q.answer) ? q.choices.indexOf(q.answer) : -1),
            flags: q.flags || [],
            solution: q.solution || '',
            type: q.choices?.length ? 'MC' : (q.type === 'NR' || q.questionType === 'NR' ? 'NR' : 'WR')
          };
  
          // Only include originalQuestion if valid
          return QuizQuestion.create({
            ...baseQuestion,
            ...(q.originalQuestion && mongoose.Types.ObjectId.isValid(q.originalQuestion)) && {
              originalQuestion: q.originalQuestion
            }
          });
        })
      );
  
      const updatedQuiz = await Quiz.findByIdAndUpdate(
        quizId,
        {
          title,
          pdfSettings: pdfSettings || {},
          unit,
          questions: newQuestions.map(q => q._id),
          lastEditedBy: req.user._id
        },
        { new: true, populate: 'questions' }
      );
  
      res.json(updatedQuiz);
    } catch (error) {
      res.status(500).json({
        error: 'Server error',
        message: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  };

export const copyQuiz = async (req, res) => {
  try {
    const { courseId, quizId } = req.params;
    
    // Find the original quiz with populated questions
    const originalQuiz = await Quiz.findById(quizId).populate('questions');
    
    if (!originalQuiz) {
      return res.status(404).json({ error: 'The quiz you\'re looking for doesn\'t exist or has been removed.' });
    }

    // Check if user has access to the quiz (owner or collaborator)
    const hasAccess = originalQuiz.owner.toString() === req.user._id.toString() || 
                     originalQuiz.collaborators.some(collab => collab.toString() === req.user._id.toString());
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'You don\'t have permission to access this quiz.' });
    }

    // Copy all quiz questions
    const copiedQuestions = await Promise.all(
      originalQuiz.questions.map(async (question) => {
        const questionData = question.toObject();
        delete questionData._id;
        delete questionData.createdAt;
        delete questionData.updatedAt;
        return await QuizQuestion.create(questionData);
      })
    );

    // Create the new quiz with copied data
    const newQuiz = new Quiz({
      title: `${originalQuiz.title} (Copy)`,
      unit: originalQuiz.unit,
      course: courseId,
      questions: copiedQuestions.map(q => q._id),
      owner: req.user._id,
      collaborators: [],
      lastEditedBy: req.user._id
    });

    const savedQuiz = await newQuiz.save();
    
    // Add quiz to course
    await Course.findByIdAndUpdate(courseId, {
      $addToSet: { quizzes: savedQuiz._id }
    });

    // Populate the owner and lastEditedBy fields before returning
    const populatedQuiz = await Quiz.findById(savedQuiz._id)
      .populate('owner', 'firstName lastName email')
      .populate('lastEditedBy', 'firstName lastName email');

    res.status(201).json(populatedQuiz);
  } catch (error) {
    console.error('Copy quiz error:', error);
    res.status(500).json({ 
      error: 'Server error',
      message: error.message
    });
  }
};

  export const deleteQuiz = async (req, res) => {
    try {
      // First find the quiz to get question references
      const quiz = await Quiz.findById(req.params.quizId);
      
      if (!quiz) {
        return res.status(404).json({ error: 'The quiz you\'re looking for doesn\'t exist or has been removed.' });
      }

      // When a quiz is deleted, it must also be removed from the `sharedQuizzes` array
      // of all users who were collaborators to prevent broken references in their accounts.
      await User.updateMany(
        { _id: { $in: quiz.collaborators } },
        { $pull: { sharedQuizzes: quiz._id } }
      );

      // Delete all associated quiz questions to clean up orphaned documents.
      await QuizQuestion.deleteMany({
        _id: { $in: quiz.questions }
      });

      // Now delete the quiz itself
      await Quiz.findByIdAndDelete(req.params.quizId);

      // Remove quiz reference from course
      await Course.findByIdAndUpdate(req.params.courseId, {
        $pull: { quizzes: req.params.quizId }
      });

      res.json({ 
        message: 'Quiz and associated questions deleted successfully',
        deletedQuestions: quiz.questions.length
      });
    } catch (error) {
      console.error('Delete quiz error:', error);
      res.status(500).json({ 
        error: 'Server error',
        details: error.message
      });
    }
  };

// @desc    Add a user as a collaborator to a quiz
// @route   POST /api/courses/:courseId/quizzes/:quizId/collaborators
// @access  Private (Owner only)
export const addCollaborator = async (req, res) => {
  try {
    const { email } = req.body;
    const { quizId } = req.params;
    if (!email) return res.status(400).json({ error: 'Please enter an email address.' });
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'We couldn\'t find an account with this email address.' });
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ error: 'The quiz you\'re looking for doesn\'t exist or has been removed.' });
    
    // Check collaborator limit
    const currentCollaborators = quiz.collaborators.length;
    const limitCheck = SubscriptionUtils.checkLimit(
      req.user.subscriptionPlan, 
      'maxCollaboratorsPerQuiz', 
      currentCollaborators
    );
    
    if (!limitCheck.isAllowed) {
      return res.status(403).json({ 
        error: 'You\'ve reached the maximum number of collaborators for this quiz.',
        code: 'COLLABORATOR_LIMIT_REACHED',
        limit: limitCheck.limit,
        current: currentCollaborators,
        message: `You can only add up to ${limitCheck.limit} collaborators per quiz. Upgrade your plan to add more.`
      });
    }
    
    // Prevent adding owner as collaborator
    if (quiz.owner.toString() === user._id.toString()) {
      return res.status(400).json({ error: 'You cannot add yourself as a collaborator.' });
    }
    // To establish the sharing relationship, we perform two updates:
    // 1. Add the user's ID to the quiz's `collaborators` array.
    if (!quiz.collaborators.some(id => id.toString() === user._id.toString())) {
      quiz.collaborators.push(user._id);
      await quiz.save();
    }
    // 2. Add the quiz's ID to the user's `sharedQuizzes` array.
    // This creates a two-way link, making it easy to find all quizzes shared with a user.
    if (!user.sharedQuizzes.some(id => id.toString() === quiz._id.toString())) {
        user.sharedQuizzes.push(quiz._id);
        await user.save();
    }
    const updatedQuiz = await Quiz.findById(quizId)
      .populate('owner', 'firstName lastName email profilePictureBase64')
      .populate('collaborators', 'firstName lastName email profilePictureBase64')
      .lean();

    // The user's role is re-evaluated and sent back with the updated quiz data.
    let userRole = 'viewer'; // default role
    if (updatedQuiz.owner._id.toString() === req.user._id.toString()) {
      userRole = 'owner';
    } else if (updatedQuiz.collaborators.some(collab => collab._id.toString() === req.user._id.toString())) {
      userRole = 'collaborator';
    }

    res.json({ ...updatedQuiz, userRole });
  } catch (error) {
    console.error('Error in addCollaborator:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// @desc    Remove a user as a collaborator from a quiz
// @route   DELETE /api/courses/:courseId/quizzes/:quizId/collaborators/:userId
// @access  Private (Owner only)
export const removeCollaborator = async (req, res) => {
  try {
    const { quizId, userId } = req.params;
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ error: 'The quiz you\'re looking for doesn\'t exist or has been removed.' });
    
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'We couldn\'t find an account with this email address.' });
    
    // To remove a collaborator, the two-way link must be severed:
    // 1. Remove the user's ID from the quiz's `collaborators` array.
    quiz.collaborators = quiz.collaborators.filter(id => id.toString() !== userId);
    await quiz.save();
    
    // 2. Remove the quiz's ID from the user's `sharedQuizzes` array.
    user.sharedQuizzes = user.sharedQuizzes.filter(id => id.toString() !== quizId);
    await user.save();

    const updatedQuiz = await Quiz.findById(quizId)
      .populate('owner', 'firstName lastName email profilePictureBase64')
      .populate('collaborators', 'firstName lastName email profilePictureBase64')
      .lean();

    // Add userRole field
    let userRole = 'viewer'; // default role
    if (updatedQuiz.owner._id.toString() === req.user._id.toString()) {
      userRole = 'owner';
    } else if (updatedQuiz.collaborators.some(collab => collab._id.toString() === req.user._id.toString())) {
      userRole = 'collaborator';
    }

    res.json({ ...updatedQuiz, userRole });
  } catch (error) {
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// @desc    Get all quizzes shared with the current user across all courses
// @route   GET /api/shared-quizzes
// @access  Private
export const getSharedQuizzes = async (req, res) => {
  try {
    // A user's `sharedQuizzes` array contains the IDs of all quizzes they collaborate on.
    // This endpoint retrieves all those quizzes in a single request.
    const sharedQuizIds = req.user.sharedQuizzes;

    let sharedQuizzes = [];
    // Obtain the quizzes from using the id's obtained from the sharedQuizzes array.
    if (sharedQuizIds && sharedQuizIds.length > 0) {
      sharedQuizzes = await Quiz.find({ 
        _id: { $in: sharedQuizIds }
      })
        .select('title questions updatedAt unit owner createdAt lastEditedBy course')
        .populate('owner', 'firstName lastName email')
        .populate('lastEditedBy', 'firstName lastName email')
        .populate('course', 'name') // Populate course info since this is cross-course
        .sort({ updatedAt: -1 });
    }

    // Attach the 'collaborator' role to each quiz for frontend consistency.
    const sharedWithRole = sharedQuizzes.map(quiz => ({
      ...quiz.toObject(),
      userRole: 'collaborator'
    }));

    res.json(sharedWithRole);
  } catch (error) {
    console.error("Error in getSharedQuizzes:", error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};