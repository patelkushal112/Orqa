import mongoose from 'mongoose';

const gradedFileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  contentType: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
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
  ocrText: {
    type: String
  },
  gradedContent: {
    type: String
  },
  hasGrading: {
    type: Boolean,
    default: false
  },
  gradingError: {
    type: String
  }
});

const GradedFile = mongoose.model('GradedFile', gradedFileSchema);

export default GradedFile; 