/**
 * CurriculumChunk model - CURRENTLY DISABLED
 * 
 * This model is commented out as the system now uses topic/keyword extraction
 * at the file level instead of chunk-based embeddings. 
 * 
 * Kept here for potential future use if chunk-based RAG is needed again.
 */

// import mongoose from 'mongoose';
// import { usersDB } from '../config/database.js';

// const curriculumChunkSchema = new mongoose.Schema({
//   curriculumFile: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'CurriculumFile',
//     required: true
//   },
//   course: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'Course',
//     required: true
//   },
//   user: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User',
//     required: true
//   },
//   chunkIndex: {
//     type: Number,
//     required: true
//   },
//   pageNumber: {
//     type: Number,
//     required: false
//   },
//   content: {
//     type: String,
//     required: true
//   },
//   contentLength: {
//     type: Number,
//     required: true
//   },
//   embedding: {
//     type: [Number],
//     default: []
//   },
//   createdAt: {
//     type: Date,
//     default: Date.now
//   }
// });

// export default usersDB.model('CurriculumChunk', curriculumChunkSchema);


