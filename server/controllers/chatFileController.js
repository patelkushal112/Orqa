import axios from 'axios';
import { PassThrough } from 'stream';
import { createInterface } from 'readline';
import mongoose from 'mongoose';
import ChatMessage from '../models/ChatMessage.js';
import { gridFSBucket } from '../config/database.js';
import CurriculumFile from '../models/CurriculumFile.js';

import { saveMessage } from './chatController.js';
import { manuallyTrackUsage } from '../middleware/subscription.js';

const extractAllQuizJsons = (text) => {
  // Regex to look for '```json\n{' at the start and '}\n```' at the end
  // This regex captures the JSON content in group 1.
  const jsonRegex = /```json\n([\s\S]*?)\n```/g;
  const matches = text.match(jsonRegex);
  console.log('Matches:', matches);
  const results = [];

  if (!matches) return [];

  for (const rawBlock of matches) {
    // Extract the actual JSON string from the matched block using the capturing group
    const jsonStringMatch = rawBlock.match(/```json\n([\s\S]*?)\n```/);
    if (!jsonStringMatch || jsonStringMatch.length < 2) {
      // This case should ideally not be hit if the outer regex matched, but keep for safety.
      console.warn('Regex matched block but failed to capture content:', rawBlock);
      continue;
    }

    try {
      // Parse the JSON string and add it to the results array
      const parsed = JSON.parse(jsonStringMatch[1]);
      results.push(parsed);
    } catch (error) {
      console.error('Failed to parse JSON:', jsonStringMatch[1], error);
    }
  }

  return results;
};


export const processChatWithFile = async (req, res) => {
  // Set headers for streaming immediately
  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Transfer-Encoding', 'chunked');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  let fullGeminiResponse = '';
  const geminiApiKey = process.env.GEMINI_API_KEY;
  let geminiUsageMetadata = null;

  try {
    const { message, quizId, curriculumId } = req.body; // Extract text message and quizId from FormData fields
    const file = req.file; // 'file' is the field name used in formData.append('file', selectedFile)

    if (!geminiApiKey) {
        console.error('Error: GEMINI_API_KEY is not set.');
        res.status(500).write('Error: API key configuration error.');
        return res.end();
    }

    if (!message && !file) {
      res.status(400).write('Error: Text message or a file is required.');
      return res.end();
    }

    // 1. Fetch conversation history (user-specific)
    let conversationHistory = [];
    if (quizId) {
      let queryQuizId = quizId;
      if (mongoose.Types.ObjectId.isValid(quizId)) {
        queryQuizId = new mongoose.Types.ObjectId(quizId);
      }
      const history = await ChatMessage.find({ 
        quiz: queryQuizId,
        user: req.user._id
      })
        .sort({ createdAt: -1 })
        .limit(20) // Fetch last 20 messages for context
        .lean();

      // Map history to Gemini's 'contents' format
      conversationHistory = history.reverse().map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));
    }

    // 2. Prepare the current user turn including the file
    const currentUserParts = [];
    if (message) {
      currentUserParts.push({ text: message });
    }

    if (file) {
      const fileBase64 = file.buffer.toString('base64'); // Get base64 string from buffer

      if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
        currentUserParts.push({
          inlineData: {
            mimeType: file.mimetype,
            data: fileBase64,
          }
        });
      } else if (file.mimetype.startsWith('text/')) {
        const textContent = file.buffer.toString('utf8');
        currentUserParts.push({ text: `\n\n--- Attached File: ${file.originalname} ---\n${textContent}\n--- End of File ---` });
      } else {
        currentUserParts.push({ text: `\n\n--- Attached File: ${file.originalname} (unsupported type: ${file.mimetype}) ---` });
      }
      console.log(`Attached file: ${file.originalname}, MIME: ${file.mimetype}`);
    }

    if (curriculumId) {
      try {
        // Fetch curriculum file with extracted topics and keywords
        const curriculum = await CurriculumFile.findById(curriculumId);
        
        if (curriculum) {
          // Build context from extracted topics and keywords
          const hasTopics = curriculum.topics && curriculum.topics.length > 0;
          const hasKeywords = curriculum.keywords && curriculum.keywords.length > 0;
          const hasChapters = curriculum.chapters && curriculum.chapters.length > 0;
          const hasUnits = curriculum.units && curriculum.units.length > 0;
          const hasTheorems = curriculum.theorems && curriculum.theorems.length > 0;
          
          if (hasTopics || hasKeywords || hasChapters || hasUnits || hasTheorems) {
            // Use extracted metadata as context
            let contextText = `--- Curriculum Reference: ${curriculum.filename} ---\n\n`;
            
            if (hasChapters) {
              contextText += `Chapters:\n${curriculum.chapters.map(c => `• ${c}`).join('\n')}\n\n`;
            }
            
            if (hasUnits) {
              contextText += `Units/Sections:\n${curriculum.units.map(u => `• ${u}`).join('\n')}\n\n`;
            }
            
            if (hasTopics) {
              contextText += `Topics Covered:\n${curriculum.topics.map(t => `• ${t}`).join('\n')}\n\n`;
            }
            
            if (hasTheorems) {
              contextText += `Theorems/Laws/Principles:\n${curriculum.theorems.map(t => `• ${t}`).join('\n')}\n\n`;
            }
            
            if (hasKeywords) {
              contextText += `Keywords: ${curriculum.keywords.join(', ')}\n\n`;
            }
            
            contextText += `--- End of Curriculum Reference ---`;
            
            currentUserParts.push({ text: `\n\n${contextText}` });
            console.log(`Using extracted curriculum metadata for ${curriculum.filename}`);
            console.log('Metadata:', {
              topics: curriculum.topics?.length || 0,
              keywords: curriculum.keywords?.length || 0,
              chapters: curriculum.chapters?.length || 0,
              units: curriculum.units?.length || 0,
              theorems: curriculum.theorems?.length || 0
            });
          } else {
            // Fallback: attach entire PDF if no metadata extracted yet
            const downloadStream = gridFSBucket.openDownloadStream(curriculum.gridFSId);
            const chunks = [];
            for await (const chunk of downloadStream) {
              chunks.push(chunk);
            }
            const fileBuffer = Buffer.concat(chunks);
            const fileBase64 = fileBuffer.toString('base64');
            
            if (curriculum.contentType === 'application/pdf' || curriculum.contentType.startsWith('image/')) {
              currentUserParts.push({
                inlineData: {
                  mimeType: curriculum.contentType,
                  data: fileBase64,
                }
              });
            } else if (curriculum.contentType.startsWith('text/')) {
              const textContent = fileBuffer.toString('utf8');
              currentUserParts.push({ text: `\n\n--- Attached Curriculum: ${curriculum.filename} ---\n${textContent}\n--- End of Curriculum ---` });
            } else {
              currentUserParts.push({ text: `\n\n--- Attached Curriculum: ${curriculum.filename} (unsupported type: ${curriculum.contentType}) ---` });
            }
            console.log(`Fallback: attached full curriculum ${curriculum.filename}, MIME: ${curriculum.contentType} (metadata not available)`);
          }
        } else {
          console.warn(`Curriculum file with ID ${curriculumId} not found.`);
        }
      } catch (err) {
        console.error('Error retrieving curriculum metadata:', err);
      }
    }

    // Construct the full 'contents' array for Gemini
    const contents = [
      ...conversationHistory,
      { role: 'user', parts: currentUserParts }
    ];

    // 3. Save the user's message to the database (with file info)
    // This is correctly placed here.
    const curriculumInfo = curriculumId ? { curriculumId } : null;
    await saveMessage(quizId, message || '', 'user', req.user._id, [], curriculumInfo);

    // 4. Call Gemini API
    const geminiResponse = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${geminiApiKey}`,
        {
            "system_instruction": {
                "parts": [
                    {
                        "text": `Act as a teaching assistant for a teacher, and strictly follow the reference curriculum or material attached.
                            If prompted to create/write/generate a question, respond in the JSON format:
                            
                            For multiple choice questions:
                                {"subject": "math",
                                "chapter": "trigonometry",
                                "question": "Determine the value of $\\\\cos\\left(\\\\frac{7\\\\pi}{6}\\\\right)$.",
                                "choices": [
                                    "$\\\\frac{\\\\sqrt{3}}{2}$",
                                    "-$\\\\frac{\\\\sqrt{3}}{2}$",
                                    "-$\\\\frac{1}{2}$",
                                    "$\\\\frac{1}{2}$"
                                ],
                                "answerIndex": 1,
                                "type": "MC"}
                                
                            For written response questions:
                                {"subject": "math",
                                "chapter": "algebra",
                                "question": "Solve for x: 2x + 5 = 13",
                                "choices": [],
                                "answerIndex": null,
                                "type": "WR"}
                                
                            For numerical response questions (1-4 digit answers):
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

    // 5. Handle the streaming response and save bot message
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
                    fullGeminiResponse += textPart;
                }
                const usage = data?.usageMetadata || data?.candidates?.[0]?.usageMetadata;
                if (usage) {
                    geminiUsageMetadata = usage;
                }
            } catch (e) {
                console.error("Error parsing SSE data chunk:", e, "Chunk:", line);
            }
        }
    });

    rl.on('close', async () => { // <--- HERE'S THE IMPORTANT CHANGE
        res.end();
        console.log("Streaming to client finished.");
        console.log("Full Gemini Response:\n", fullGeminiResponse);
        if (geminiUsageMetadata) {
          console.log(
            `Gemini tokens — input: ${geminiUsageMetadata.promptTokenCount || 0}, output: ${geminiUsageMetadata.candidatesTokenCount || 0}, total: ${geminiUsageMetadata.totalTokenCount || 0}`
          );
        } else {
          console.log('Gemini usageMetadata not available from response.');
        }

        const allParsedQuizzes = extractAllQuizJsons(fullGeminiResponse); // Re-use the existing extraction logic
        const curriculumInfo = curriculumId ? { curriculumId } : null;
        await saveMessage(quizId, fullGeminiResponse, 'bot', req.user._id, allParsedQuizzes, curriculumInfo);
        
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
        res.write(`\n\nError: Failed to stream response from API (${err.message || 'Unknown error'}).`);
        res.end();
    });

  } catch (error) {
      console.error('Error in processChatWithFile:', error.message);
      if (!res.headersSent) {
          res.status(500);
          res.setHeader('Content-Type', 'text/plain');
      }
      res.write(`\n\nError: Failed to process chat with file (${error.message || 'Unknown error'}).`);
      res.end();
  }
}; 