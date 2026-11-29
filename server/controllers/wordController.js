import fs from 'fs';
import path from 'path';
import os from 'os';
import { v4 as uuidv4 } from 'uuid';
import { rimrafSync } from 'rimraf';
import { spawn } from 'child_process';
import { manuallyTrackUsage } from '../middleware/subscription.js';
import { fileURLToPath } from 'url';

// Get __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper function to call Python script and generate Word document
const generateWordDocumentWithPython = (payload, outputPath, tempDir) => {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(__dirname, '../Qgen.py');
    const pythonExecutable = path.join(__dirname, '../venv/bin/python');
    
    // Create a temporary JSON file to avoid command line size limits
    const payloadFile = path.join(tempDir, 'payload.json');
    fs.writeFileSync(payloadFile, JSON.stringify(payload, null, 2));
    
    // Process base64 images and save them to temp directory
    const imageMap = {};
    if (payload.base64Images && payload.base64Images.length > 0) {
      for (let i = 0; i < payload.base64Images.length; i++) {
        const base64String = payload.base64Images[i];
        const matches = base64String.match(/^data:image\/([a-zA-Z0-9]+);base64,(.*)$/);
        if (matches && matches.length >= 3) {
          const imageType = matches[1];
          const base64Data = matches[2];
          const filename = `image_${i}_${Date.now()}.${imageType}`;
          const imageFilePath = path.join(tempDir, filename);
          
          fs.writeFileSync(imageFilePath, base64Data, { encoding: 'base64' });
          imageMap[base64String] = filename;
        }
      }
    }
    
    // Create a simplified payload without base64 data
    const simplifiedPayload = {
      ...payload,
      base64Images: [], // Remove base64 data
      imageMap: imageMap, // Add processed image map
      tempDir: tempDir
    };
    
    // Write simplified payload to file
    const simplifiedPayloadFile = path.join(tempDir, 'simplified_payload.json');
    fs.writeFileSync(simplifiedPayloadFile, JSON.stringify(simplifiedPayload, null, 2));
    
    const pythonProcess = spawn(pythonExecutable, [pythonScript, simplifiedPayloadFile, outputPath]);
    
    let stdout = '';
    let stderr = '';
    
    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        console.log('Python script output:', stdout);
        resolve(outputPath);
      } else {
        console.error('Python script error:', stderr);
        reject(new Error(`Python script failed with code ${code}: ${stderr}`));
      }
    });
    
    pythonProcess.on('error', (error) => {
      console.error('Failed to start Python script:', error);
      reject(error);
    });
  });
};

export const generateWordDocument = async (req, res) => {
  console.log('Word Document Generation Request Body:', JSON.stringify(req.body, null, 2));
  const { title, questions, spacings, base64Images } = req.body;
  let tempDir;
  let outputPath;

  try {
    // Validate required fields
    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      throw new Error('Questions array is required and must not be empty');
    }
    
    console.log('Processing Word document generation with:', {
      title: title || 'No title',
      questionsCount: questions.length,
      hasSpacings: !!spacings,
      hasBase64Images: !!(base64Images && base64Images.length > 0)
    });
    
    // Create temporary directory
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'word-'));
    console.log('Created temporary directory:', tempDir);
    
    // Create output filename
    const outputFilename = `${title || 'document'}_${uuidv4()}.docx`.replace(/[^a-zA-Z0-9._-]/g, '_');
    outputPath = path.join(tempDir, outputFilename);
    console.log('Output path:', outputPath);

    // Prepare payload for Python script
    const payload = {
      title: title || 'Generated Document',
      questions: questions,
      spacings: spacings || {},
      base64Images: base64Images || []
    };

    console.log('Calling Python script to generate Word document...');
    
    // Call Python script to generate Word document
    await generateWordDocumentWithPython(payload, outputPath, tempDir);
    
    // Check if file was created successfully
    if (!fs.existsSync(outputPath)) {
      throw new Error('Python script failed to create Word document');
    }

    console.log('Word document created successfully, size:', fs.statSync(outputPath).size, 'bytes');

    // Read the generated Word document
    const fileBuffer = fs.readFileSync(outputPath);
    
    // Set response headers for file download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${outputFilename}"`);
    res.setHeader('Content-Length', fileBuffer.length);
    
    // Send the document
    res.send(fileBuffer);

    console.log('Word document sent successfully');

    // Track usage after successful Word document generation
    if (req.usageTracking) {
      manuallyTrackUsage(
        req.usageTracking.userId,
        req.usageTracking.limitType,
        req.usageTracking.incrementAmount
      ).catch(error => {
        console.error('Error tracking usage after Word document generation:', error);
      });
    }

  } catch (error) {
    console.error('Word document generation error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        error: error.message.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '')
      });
    }
  } finally {
    // Cleanup temporary directory after response is sent
    setTimeout(() => {
      if (tempDir && fs.existsSync(tempDir)) {
        try {
          rimrafSync(tempDir, { maxRetries: 3 });
          console.log('Cleanup completed for:', tempDir);
        } catch (cleanupError) {
          console.warn('Cleanup error for', tempDir, ':', cleanupError);
        }
      }
    }, 1000); // Wait 1 second to ensure file transfer is complete
  }
};
