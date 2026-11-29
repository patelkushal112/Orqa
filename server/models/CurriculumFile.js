import mongoose from 'mongoose';
import { usersDB } from '../config/database.js';

const curriculumFileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  contentType: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return v === 'application/pdf';
      },
      message: 'Only PDF files are allowed'
    }
  },
  size: {
    type: Number,
    required: true,
    max: [10 * 1024 * 1024, 'File size cannot exceed 10MB'] // 10MB limit
  },
  uploadDate: {
    type: Date,
    default: Date.now
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  gridFSId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  topics: {
    type: [String],
    default: []
  },
  keywords: {
    type: [String],
    default: []
  },
  chapters: {
    type: [String],
    default: []
  },
  units: {
    type: [String],
    default: []
  },
  theorems: {
    type: [String],
    default: []
  }
});

export default usersDB.model('CurriculumFile', curriculumFileSchema); 