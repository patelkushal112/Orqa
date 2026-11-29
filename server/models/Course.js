import mongoose from 'mongoose';
import { usersDB } from '../config/database.js';

const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }, 
  quizzes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz'
  }],
  units: {
    type: [String],
    default: []
  },
  pattern: {
    type: String,
    default: 'bg-pattern-1'
  }
});

export default usersDB.model('Course', courseSchema);