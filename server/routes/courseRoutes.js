import express from 'express';
import multer from 'multer';
import { protect, checkQuizAccess } from '../middleware/auth.js';
import { checkUsageLimit, trackUsageAfterSuccess, requireFeature } from '../middleware/subscription.js';
import { createCourse, getCourses, getCourse, deleteCourse, updateCourse } from '../controllers/courseController.js';
import { createQuiz, getQuizzesByCourse, getQuiz, updateQuiz, deleteQuiz, addCollaborator, removeCollaborator, getSharedQuizzes, copyQuiz } from '../controllers/quizController.js';
import { uploadCurriculum, getCurriculumFiles, downloadCurriculum, deleteCurriculum } from '../controllers/curriculumController.js';
import {
    uploadGradedFile,
    getGradedFiles,
    getGradedFile,
    downloadGradedFile,
    deleteGradedFile,
} from '../controllers/gradingController.js';
import { courseValidations, handleValidationErrors } from '../middleware/validation.js';
import { param } from 'express-validator';
import mongoose from 'mongoose';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Course routes - track course creation
router.post('/create', protect, checkUsageLimit('coursesCreated'), trackUsageAfterSuccess, courseValidations.createCourse, createCourse);
router.get('/get', protect, getCourses);
router.get('/:id', protect, courseValidations.getCourse, getCourse);
router.put('/:id', protect, courseValidations.updateCourse, updateCourse);
router.delete('/:id', protect, courseValidations.deleteCourse, deleteCourse);

// Quiz routes
router.post('/:courseId/quizzes', protect, courseValidations.createQuiz, createQuiz);
router.post('/:courseId/quizzes/:quizId/copy', protect, courseValidations.copyQuiz, copyQuiz);
router.get('/:courseId/quizzes', protect, param('courseId').custom((value) => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    throw new Error('courseId must be a valid MongoDB ObjectId');
  }
  return true;
}), handleValidationErrors, getQuizzesByCourse);
router.get('/:courseId/quizzes/:quizId', protect, courseValidations.getQuiz, getQuiz);
router.put('/:courseId/quizzes/:quizId', protect, checkQuizAccess, courseValidations.updateQuiz, updateQuiz);
router.delete('/:courseId/quizzes/:quizId', protect, checkQuizAccess, courseValidations.deleteQuiz, deleteQuiz);
router.post('/:courseId/quizzes/:quizId/collaborators', protect, courseValidations.addCollaborator, addCollaborator);
router.delete('/:courseId/quizzes/:quizId/collaborators/:userId', protect, courseValidations.removeCollaborator, removeCollaborator);

// Curriculum routes - track curriculum uploads
router.post('/:courseId/curriculum', protect, upload.single('file'), checkUsageLimit('curriculumUploadsThisMonth'), trackUsageAfterSuccess, courseValidations.uploadCurriculum, uploadCurriculum);
router.get('/:courseId/curriculum', protect, courseValidations.getCurriculumFiles, getCurriculumFiles);
router.get('/:courseId/curriculum/:fileId', protect, courseValidations.downloadCurriculum, downloadCurriculum);
router.delete('/:courseId/curriculum/:fileId', protect, courseValidations.deleteCurriculum, deleteCurriculum);

// Graded File routes - premium feature with file upload tracking
router.route('/:courseId/graded-files')
    .post(protect, requireFeature('automaticGrading'), upload.single('file'), checkUsageLimit('fileUploadsThisMonth'), trackUsageAfterSuccess, courseValidations.uploadGradedFile, uploadGradedFile)
    .get(protect, requireFeature('automaticGrading'), courseValidations.getGradedFiles, getGradedFiles);

router.route('/:courseId/graded-files/:fileId')
    .get(protect, requireFeature('automaticGrading'), courseValidations.getGradedFile, getGradedFile)
    .delete(protect, requireFeature('automaticGrading'), courseValidations.deleteGradedFile, deleteGradedFile);

router.route('/:courseId/graded-files/:fileId/download')
    .get(protect, requireFeature('automaticGrading'), courseValidations.downloadGradedFile, downloadGradedFile);

export default router;