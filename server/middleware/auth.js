import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Quiz from '../models/Quiz.js';

export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) return res.status(401).json({ message: 'Please log in to access this feature.' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) throw new Error('User not found');
    
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth error:', error.message);
    res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
};

export const checkQuizAccess = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const quiz = await Quiz.findById(quizId).select('owner collaborators');

    if (!quiz) {
      return res.status(404).json({ error: 'The quiz you\'re looking for doesn\'t exist or has been removed.' });
    }

    const isOwner = quiz.owner.toString() === req.user._id.toString();
    const isCollaborator = quiz.collaborators.some(id => id.toString() === req.user._id.toString());

    if (isOwner || isCollaborator) {
      return next();
    }

    res.status(403).json({ error: 'You don\'t have permission to access this quiz.' });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
};