import { gridFSBucket } from '../config/database.js';
import GradedFile from '../models/GradedFile.js';
import MistralClient from '@mistralai/mistralai';
import axios from 'axios';
import dotenv from 'dotenv';
import Quiz from '../models/Quiz.js';
import QuizQuestion from '../models/QuizQuestion.js';

dotenv.config();

const apiKey = process.env.MISTRAL_API_KEY;
const client = new MistralClient(apiKey);
const geminiApiKey = process.env.GEMINI_API_KEY;


// @desc    Upload graded file
// @route   POST /api/courses/:courseId/graded-files
// @access  Private
export const uploadGradedFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        if (req.file.mimetype !== 'application/pdf') {
            return res.status(400).json({ error: 'Only PDF files are allowed' });
        }

        if (req.file.size > 10 * 1024 * 1024) { // 10MB limit
            return res.status(400).json({ error: 'File size cannot exceed 10MB' });
        }

        let ocrText = '';
        let gradedResult = {};

        // Validate quizId
        const { quizId } = req.body;
        if (!quizId) {
            return res.status(400).json({ error: 'quizId is required' });
        }

        // Fetch quiz and questions
        const quiz = await Quiz.findOne({ _id: quizId, course: req.params.courseId })
            .populate({ path: 'questions', model: 'QuizQuestion' })
            .lean();
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found for this course' });
        }
        if (!quiz.questions || quiz.questions.length === 0) {
            return res.status(400).json({ error: 'Selected quiz has no questions' });
        }

        // --- Mistral AI OCR ---
        try {
            console.log('Sending file to Mistral AI for OCR...');

            // Convert buffer to data URI
            const b64 = req.file.buffer.toString('base64');
            const dataURI = `data:${req.file.mimetype};base64,${b64}`;

            const ocrResponse = await axios.post('https://api.mistral.ai/v1/ocr', {
                "model": "mistral-ocr-latest",
                "document": {
                    "document_url": dataURI,
                    "type": "document_url"
                },
                "document_annotation_format": null,
                "bbox_annotation_format": null
            }, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                }
            });

            console.log('--- Raw Mistral AI Response ---');
            console.log(JSON.stringify(ocrResponse.data, null, 2));
            console.log('-------------------------------');
            
            ocrText = ocrResponse.data.pages.map(page => page.markdown).join('\n\n');
            console.log('--- OCR Result from Mistral AI ---');
            console.log(ocrText);
            console.log('---------------------------------');

            // --- Gemini AI Grading ---
            try {
                console.log('Sending OCR text to Gemini for grading...');

                // Build dynamic questions block from selected quiz
                const questionsBlock = quiz.questions.map((q, idx) => {
                    const choicesText = (q.choices && q.choices.length > 0)
                        ? q.choices.map((c, i) => `${String.fromCharCode(65 + i)}. ${c}`).join('\n')
                        : null;
                    const header = `Question ${idx + 1}: ${q.question}`;
                    const unitLine = quiz.unit ? `Unit: ${quiz.unit}` : '';
                    const choicesSection = choicesText ? `Choices:\n${choicesText}` : 'Written response (no choices)';
                    const answerLine = `Correct Answer: ${q.answer !== undefined && q.answer !== null ? q.answer : (typeof q.answerIndex === 'number' && q.answerIndex >= 0 ? String.fromCharCode(65 + q.answerIndex) : 'N/A')}`;
                    return [header, unitLine, choicesSection, answerLine].filter(Boolean).join('\n');
                }).join('\n\n');

                const gradingPrompt = `You are an expert grading assistant. Analyze the student's submission and compare it against the quiz below. For each question, identify parts of the answer that are correct, partially correct, or incorrect.

**Output Format:** Your response must be a valid JSON array, where each object represents a graded question and follows this schema:
- "question": (string) The text of the question.
- "correct_parts": (string[]) A list of parts that were answered correctly.
- "partial_parts": (string[]) A list of parts that were answered partially correctly.
- "incorrect_parts": (string[]) A list of parts that were answered incorrectly.
- "ans_analysis": (string) A detailed analysis of the answer, including feedback and suggestions for improvement.

**Rules for Analysis:**
- Break the student's answer into small parts: sentences for prose, single lines/equations for math.
- Be concise but thorough in your analysis. And use double slashes for latex functions.
- If a part is not present in the student's answer, leave the corresponding array empty.

**Quiz (questions with correct answers):**
---
${questionsBlock}
---`;

                const geminiResponse = await axios.post(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
                    {
                        "contents": [
                            {
                                "parts": [
                                    { "text": gradingPrompt },
                                    { "text": "\n\nStudent's Submission (from OCR):\n---" },
                                    { "text": ocrText }
                                ]
                            }
                        ],
                        "generationConfig": {
                            "responseMimeType": "application/json",
                        }
                    },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                        }
                    }
                );

                console.log('--- Grading Result from Gemini ---');
                const gradedMarkdown = geminiResponse.data.candidates[0].content.parts[0].text;
                console.log(gradedMarkdown);
                
                // Store the graded markdown content directly
                gradedResult = {
                    gradedContent: gradedMarkdown,
                    hasGrading: true
                };
                
                console.log('---------------------------------');

            } catch (gradingError) {
                console.error('Gemini AI Grading Error:', gradingError);
                // Store error state but don't fail the request
                gradedResult = {
                    gradedContent: ocrText, // Fallback to original OCR text
                    hasGrading: false,
                    error: 'Grading failed'
                };
            }
            // --- End of Gemini AI Grading ---

        } catch (ocrError) {
            console.error('Mistral AI OCR Error:', ocrError);
            // Fail the request if OCR fails to prevent followup errors.
            return res.status(500).json({ error: 'Error processing file with OCR' });
        }
        // --- End of Mistral AI OCR ---

        const uploadStream = gridFSBucket.openUploadStream(req.file.originalname);
        
        const uploadPromise = new Promise((resolve, reject) => {
            uploadStream.on('finish', resolve);
            uploadStream.on('error', reject);
    });

    uploadStream.write(req.file.buffer);
    uploadStream.end();

    await uploadPromise;

    const gradedFile = await GradedFile.create({
        filename: req.file.originalname,
        contentType: req.file.mimetype,
        size: req.file.size,
        course: req.params.courseId,
        user: req.user._id,
        gridFSId: uploadStream.id,
        ocrText: ocrText,
        gradedContent: gradedResult.gradedContent || ocrText,
        hasGrading: gradedResult.hasGrading || false,
        gradingError: gradedResult.error || null
    });

    res.status(201).json(gradedFile);
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Error uploading file' });
    }
};

// @desc    Get graded files for a course
// @route   GET /api/courses/:courseId/graded-files
// @access  Private
export const getGradedFiles = async (req, res) => {
    try {
        const files = await GradedFile.find({ 
        course: req.params.courseId,
        user: req.user._id 
        }).sort({ uploadDate: -1 });
        
        res.json(files);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching files' });
    }
};

// @desc    Get single graded file
// @route   GET /api/courses/:courseId/graded-files/:fileId
// @access  Private
export const getGradedFile = async (req, res) => {
    try {
        const file = await GradedFile.findOne({ 
            _id: req.params.fileId,
            course: req.params.courseId,
            user: req.user._id 
        });
        
        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }
        
        res.json(file);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching file' });
    }
};

// @desc    Download graded file
// @route   GET /api/courses/:courseId/graded-files/:fileId
// @access  Private
export const downloadGradedFile = async (req, res) => {
    try {
        const file = await GradedFile.findById(req.params.fileId);
        
        if (!file) {
        return res.status(404).json({ error: 'File not found' });
        }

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

// @desc    Delete graded file
// @route   DELETE /api/courses/:courseId/graded-files/:fileId
// @access  Private
export const deleteGradedFile = async (req, res) => {
    try {
        const file = await GradedFile.findById(req.params.fileId);
        
        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }

        if (file.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ error: 'Not authorized' });
        }

        await gridFSBucket.delete(file.gridFSId);
        
        await GradedFile.findByIdAndDelete(req.params.fileId);
        
        const remainingFiles = await GradedFile.find({
            course: req.params.courseId,
            user: req.user._id
        }).sort({ uploadDate: -1 });
        
        res.json(remainingFiles);
    } catch (error) {
        res.status(500).json({ error: 'Error deleting file' });
    }
};
