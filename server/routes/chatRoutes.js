import express from 'express';
import multer from 'multer';
import getResponse, { getChatHistory, saveChatMessage, transferChatMessages } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';
import { checkUsageLimit, trackUsageAfterSuccess } from '../middleware/subscription.js';
import { chatValidations } from '../middleware/validation.js';

// New import for the file-enabled chat handler
import { processChatWithFile } from '../controllers/chatFileController.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
    storage: multer.memoryStorage(), // Store file in memory as a Buffer
    limits: {
      fileSize: 5 * 1024 * 1024, // Limit file size to 5MB (adjust as needed)
    },
});

// Chat generation endpoint - with usage tracking
router.post('/chat', protect, checkUsageLimit('chatRequestsThisMonth'), trackUsageAfterSuccess, chatValidations.chat, getResponse);

// Get chat history for a quiz
router.get('/quizzes/:quizId/chat', protect, chatValidations.getChatHistory, getChatHistory);

// Save a new chat message
router.post('/quizzes/:quizId/chat', protect, chatValidations.saveChatMessage, saveChatMessage);

// Transfer chat messages from temporary ID to real quiz ID
router.post('/transfer-messages', protect, chatValidations.transferChatMessages, transferChatMessages);

// For handling chat with file attachments - with usage tracking
router.post('/chat-with-file', protect, upload.single('file'), checkUsageLimit('chatRequestsThisMonth'), trackUsageAfterSuccess, chatValidations.chatWithFile, processChatWithFile);

export default router;