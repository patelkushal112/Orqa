// models/QuizQuestion.js
import mongoose from 'mongoose';
import { usersDB } from '../config/database.js';

const quizQuestionSchema = new mongoose.Schema({
  originalQuestion: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: false
  },
  grade: Number,
  level: Number,
  subject: String,
  chapter: String,
  question: String,
  choices: [String],
  answer: String,
  steps: Number,
  answerIndex: Number,
  type: {
    type: String,
    enum: ['MC', 'WR', 'NR'],
    default: 'WR'
  },
  flags: [
    {
      reason: String,
      text: String,
      date: { type: Date, default: Date.now },
    },
  ],
}, { timestamps: true });

export default usersDB.model('QuizQuestion', quizQuestionSchema);