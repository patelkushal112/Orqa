import mongoose from 'mongoose';
import { usersDB } from '../config/database.js';

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  pdfSettings: {
    type: Object,
    default: {}
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  questions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'QuizQuestion'
  }],
  // Add owner of the quiz
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Add collaborators (users with whom the quiz is shared)
  collaborators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Track the last user who edited the quiz
  lastEditedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Track last edit date automatically
  updatedAt: {
    type: Date,
    default: Date.now
  },
  unit: {
    type: String,
    required: true,
    default: 'Other'
  }
}, { timestamps: true,
    optimisticConcurrency: true });

export default usersDB.model('Quiz', quizSchema);