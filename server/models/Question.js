import mongoose from 'mongoose';
import { mathDB } from '../config/database.js';

const questionSchema = new mongoose.Schema(
  {
    grade: Number,
    level: Number,
    subject: String,
    chapter: String,
    question: String,
    choices: [String],
    answer: String,
    steps: Number,
    answerIndex: Number,
    flags: [
      {
        reason: String,
        text: String,
        date: { type: Date, default: Date.now },
      },
    ],
  },
  { collection: '30-1 Good' }
);

export default mathDB.model('Question', questionSchema);
