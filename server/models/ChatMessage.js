import mongoose from 'mongoose';
import { usersDB } from '../config/database.js';

const chatMessageSchema = new mongoose.Schema({
  quiz: {
    type: mongoose.Schema.Types.Mixed, // Allow both ObjectId and String
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: String,
    enum: ['user', 'bot'],
    required: true
  },
  text: {
    type: String,
    required: true
  },
  quizList: [{
    type: Object // Store the quiz objects that were generated in the message
  }],
  curriculum: {
    curriculumId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CurriculumFile'
    },
    filename: String
  }
}, { 
  timestamps: true // This will add createdAt and updatedAt fields
});

// Index for efficient querying of messages by quiz and user
chatMessageSchema.index({ quiz: 1, user: 1, createdAt: -1 });

export default usersDB.model('ChatMessage', chatMessageSchema); 