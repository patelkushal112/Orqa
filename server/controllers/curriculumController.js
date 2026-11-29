import { gridFSBucket } from '../config/database.js';
import CurriculumFile from '../models/CurriculumFile.js';
import { indexCurriculumPdfBuffer } from '../utils/ragProcessor.js';
import { manuallyTrackUsage } from '../middleware/subscription.js';

// @desc    Upload curriculum file
// @route   POST /api/courses/:courseId/curriculum
// @access  Private
export const uploadCurriculum = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a file to upload.' });
    }

    // Validate file type
    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'Please upload a PDF file. Other file types are not supported.' });
    }

    // Validate file size (10MB)
    if (req.file.size > 10 * 1024 * 1024) {
      return res.status(400).json({ error: 'The file is too large. Please choose a file smaller than 10MB.' });
    }

    const uploadStream = gridFSBucket.openUploadStream(req.file.originalname);
    
    // Create a promise to handle the upload
    const uploadPromise = new Promise((resolve, reject) => {
      uploadStream.on('finish', resolve);
      uploadStream.on('error', reject);
    });

    // Write file to GridFS
    uploadStream.write(req.file.buffer);
    uploadStream.end();

    // Wait for upload to complete
    await uploadPromise;

    // Create metadata record
    const curriculumFile = await CurriculumFile.create({
      filename: req.file.originalname,
      contentType: req.file.mimetype,
      size: req.file.size,
      course: req.params.courseId,
      user: req.user._id,
      gridFSId: uploadStream.id
    });

    res.status(201).json(curriculumFile);

    // Fire-and-forget topic extraction and indexing
    const geminiApiKey = process.env.GEMINI_API_KEY;
    indexCurriculumPdfBuffer({
      pdfBuffer: req.file.buffer,
      curriculumFileDoc: curriculumFile,
      courseId: req.params.courseId,
      userId: req.user._id,
      geminiApiKey
    }).then((result) => {
      console.log(`Indexed curriculum file ${curriculumFile._id}: topics extracted: ${result.topicsExtracted}`);
    }).catch((err) => {
      console.error('Curriculum indexing error:', err?.response?.data || err?.message || err);
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Unable to upload file. Please try again.' });
  }
};

// @desc    Get curriculum files for a course
// @route   GET /api/courses/:courseId/curriculum
// @access  Private
export const getCurriculumFiles = async (req, res) => {
  try {
    const files = await CurriculumFile.find({ 
      course: req.params.courseId,
      user: req.user._id 
    }).sort({ uploadDate: -1 });
    
    res.json(files);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load files. Please try again.' });
  }
};

// @desc    Download curriculum file
// @route   GET /api/courses/:courseId/curriculum/:fileId
// @access  Private
export const downloadCurriculum = async (req, res) => {
  try {
    const file = await CurriculumFile.findById(req.params.fileId);
    
    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Verify ownership
    if (file.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ error: 'Not authorized' });
    }

    const downloadStream = gridFSBucket.openDownloadStream(file.gridFSId);
    
    res.set('Content-Type', file.contentType);
    res.set('Content-Disposition', `attachment; filename="${file.filename}"`);
    
    downloadStream.pipe(res);
  } catch (error) {
    res.status(500).json({ error: 'Error downloading file' });
  }
};

// @desc    Delete curriculum file
// @route   DELETE /api/courses/:courseId/curriculum/:fileId
// @access  Private
export const deleteCurriculum = async (req, res) => {
  try {
    const file = await CurriculumFile.findById(req.params.fileId);
    
    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Verify ownership
    if (file.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ error: 'Not authorized' });
    }

    // Delete file from GridFS
    await gridFSBucket.delete(file.gridFSId);
    
    // Delete metadata
    await CurriculumFile.findByIdAndDelete(req.params.fileId);
    
    // Decrement curriculum upload counter
    await manuallyTrackUsage(req.user._id, 'curriculumUploadsThisMonth', -1);
    
    // Return remaining files
    const remainingFiles = await CurriculumFile.find({
      course: req.params.courseId,
      user: req.user._id
    }).sort({ uploadDate: -1 });
    
    res.json(remainingFiles);
  } catch (error) {
    res.status(500).json({ error: 'Error deleting file' });
  }
}; 