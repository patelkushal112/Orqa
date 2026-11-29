import axios from 'axios';
import dotenv from 'dotenv';
import { PassThrough } from 'stream';
import { createInterface } from 'readline';
import ChatMessage from '../models/ChatMessage.js';
import mongoose from 'mongoose';
import { manuallyTrackUsage } from '../middleware/subscription.js';

// Determine environment (default to 'development' if not set)
const environment = process.env.NODE_ENV || 'development';
dotenv.config({ path: `.env.${environment}` });

// Transfer chat messages from temporary ID to real quiz ID
export const transferChatMessages = async (req, res) => {
  try {
    const { tempId, realQuizId } = req.body;

    if (!tempId || !realQuizId) {
      return res.status(400).json({ error: 'Missing required information. Please try again.' });
    }

    // Validate that realQuizId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(realQuizId)) {
      return res.status(400).json({ error: 'Invalid quiz reference. Please try again.' });
    }

    // Convert realQuizId to ObjectId for consistency
    const realQuizObjectId = new mongoose.Types.ObjectId(realQuizId);

    // Update all messages with the temporary ID to use the real quiz ID, but only for the current user
    const result = await ChatMessage.updateMany(
      { 
        quiz: tempId,
        user: req.user._id
      }, // Find messages with the temporary string ID belonging to current user
      { quiz: realQuizObjectId } // Update to ObjectId
    );

    console.log(`Transferred ${result.modifiedCount} messages from temp ID ${tempId} to quiz ID ${realQuizId} for user ${req.user._id}`);
    
    res.json({ 
      success: true, 
      messagesTransferred: result.modifiedCount 
    });
  } catch (error) {
    console.error('Error transferring chat messages:', error);
    res.status(500).json({ error: 'Unable to save your conversation. Please try again.' });
  }
};

// Function to handle chat requests
// Function to handle chat requests
const getResponse = async (req, res) => {
  // Set headers for streaming immediately
  res.setHeader('Content-Type', 'text/plain'); // Client is expecting a plain text stream
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Transfer-Encoding', 'chunked');
  res.setHeader('Cache-Control', 'no-cache'); // Important for SSE/streaming
  res.setHeader('X-Content-Type-Options', 'nosniff'); // Security header

  // Variable to accumulate the full streamed response
  let fullGeminiResponse = ''; // ADDED: Initialize a variable to store the full response

  try {
      // --- START CHANGE: Expect 'contents' array in the body ---
      const { contents } = req.body;

      if (!contents || !Array.isArray(contents) || contents.length === 0) {
        res.status(400);
        res.write('Error: Please provide a message to continue the conversation.');
        res.end();
        return;
      }

      // Optional: Basic validation of the last message being from the user
      const lastMessage = contents[contents.length - 1];
      if (!lastMessage || lastMessage.role !== 'user' || !lastMessage.parts?.[0]?.text) {
        res.status(400);
        res.write('Error: Please send a message to start or continue the conversation.');
        res.end();
        return;
      }
      // --- END CHANGE: Expect 'contents' array in the body ---


      const geminiApiKey = process.env.GEMINI_API_KEY;
      if (!geminiApiKey) {
          console.error('Error: GEMINI_API_KEY is not set.');
          res.status(500);
          res.write('Error: Service temporarily unavailable. Please try again later.');
          res.end();
          return;
      }

      // Send a POST request to the Gemini API with the entire contents array
      const geminiResponse = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:streamGenerateContent?alt=sse&key=${geminiApiKey}`,
          {
              "system_instruction": {
                  "parts": [
                      {
                          "text": `Act as a teaching assistant for a teacher, and critically assess correct and incorrect answers.
                                  For multiple choice questions, use this format:
                                  {"subject": "math",
                                  "chapter": "trigonometry",
                                  "question": "Determine the value of $\\cos\\left(\\frac{7\\pi}{6}\\right)$.",
                                  "choices": [
                                      "$\\frac{\\sqrt{3}}{2}$",
                                      "-$\\frac{\\sqrt{3}}{2}$",
                                      "-$\\frac{1}{2}$",
                                      "$\\frac{1}{2}$"
                                  ],
                                  "answerIndex": 1,
                                  "type": "MC"}
                                  
                                  For written response questions, use this format:
                                  {"subject": "math",
                                  "chapter": "algebra",
                                  "question": "Solve for x: 2x + 5 = 13",
                                  "choices": [],
                                  "answerIndex": null,
                                  "type": "WR"}
                                  
                                  For numerical response questions (1-4 digit answers), use this format:
                                  {"subject": "math",
                                  "chapter": "arithmetic",
                                  "question": "What is 15 + 27?",
                                  "choices": [],
                                  "answerIndex": null,
                                  "type": "NR"}
                              When responding adhere to the conditions below:
                              - When explaining solutions to questions use katex markdown, wrapping equations in '$' or '$$' as needed.
                              - Always include the appropriate type field: "MC" for multiple choice, "WR" for written response, "NR" for numerical response
                              - When creating/writing/generating multiple questions, respond in separate JSON blocks`
                      }
                  ]
              },
              "contents": contents
          },
          {
              headers: {
                  'Content-Type': 'application/json',
              },
              responseType: 'stream'
          }
      );

      // --- Handle the streaming response ---
      const geminiStream = geminiResponse.data;

      const rl = createInterface({
          input: geminiStream,
          output: new PassThrough(),
          crlfDelay: Infinity
      });

      rl.on('line', (line) => {
          if (line.startsWith('data: ')) {
              const jsonString = line.substring(6).trim();
              if (jsonString === '[{}]' || jsonString === '') {
                return;
              }
              try {
                  const data = JSON.parse(jsonString);
                  const textPart = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                  if (textPart) {
                      res.write(textPart);
                      fullGeminiResponse += textPart; // ADDED: Accumulate the text part
                  }
              } catch (e) {
                  console.error("Error parsing SSE data chunk:", e, "Chunk:", line);
              }
          }
      });

      rl.on('close', async () => {
          res.end();
          console.log("Streaming to client finished.");
          console.log("Full Gemini Response:\n", fullGeminiResponse); // ADDED: Log the full response here
          
          // Track usage after successful streaming
          if (req.usageTracking) {
            manuallyTrackUsage(
              req.usageTracking.userId,
              req.usageTracking.limitType,
              req.usageTracking.incrementAmount
            ).catch(error => {
              console.error('Error tracking usage after streaming:', error);
            });
          }
      });

      geminiStream.on('error', (err) => {
          console.error('Error from Gemini stream:', err);
          if (!res.headersSent) {
              res.status(500);
              res.setHeader('Content-Type', 'text/plain');
          }
            res.write(`\n\nError: Unable to get a response. Please try again.`);
          res.end();
      });

  } catch (error) {
      console.error('Error initiating Gemini API request:', error.message);
      if (!res.headersSent) {
          res.status(500);
          res.setHeader('Content-Type', 'text/plain');
      }
        res.write(`\n\nError: Unable to start the conversation. Please try again.`);
      res.end();
  }
};

// Helper function to save a chat message (can be reused)
export const saveMessage = async (quizId, text, sender, userId, quizList = [], curriculum = null) => {
  // Handle both ObjectId and string (temporary) quiz IDs
  let saveQuizId = quizId;
  if (mongoose.Types.ObjectId.isValid(quizId)) {
    saveQuizId = new mongoose.Types.ObjectId(quizId);
  }

  const messageData = {
    quiz: saveQuizId,
    user: userId,
    text,
    sender,
    quizList: quizList || []
  };

  // Add curriculum info if provided
  if (curriculum) {
    messageData.curriculum = curriculum;
  }

  const message = new ChatMessage(messageData);

  await message.save();
  return message;
};

// Get chat history for a quiz
export const getChatHistory = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Handle both ObjectId and string (temporary) quiz IDs
    let queryQuizId = quizId;
    if (mongoose.Types.ObjectId.isValid(quizId)) {
      queryQuizId = new mongoose.Types.ObjectId(quizId);
    }
    
    // Filter messages by both quiz and current user to ensure user-specific chats
    const messages = await ChatMessage.find({ 
      quiz: queryQuizId,
      user: req.user._id
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json(messages.reverse()); // Reverse to get chronological order
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};

// Save a new chat message
export const saveChatMessage = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { text, sender, quizList } = req.body;

    // Handle both ObjectId and string (temporary) quiz IDs
    let saveQuizId = quizId;
    if (mongoose.Types.ObjectId.isValid(quizId)) {
      saveQuizId = new mongoose.Types.ObjectId(quizId);
    }

    const message = new ChatMessage({
      quiz: saveQuizId,
      user: req.user._id,
      text,
      sender,
      quizList: quizList || []
    });

    await message.save();
    res.status(201).json(message);
  } catch (error) {
    console.error('Error saving chat message:', error);
    res.status(500).json({ error: 'Failed to save chat message' });
  }
};

export default getResponse;