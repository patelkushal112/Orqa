import fs from 'fs';
import path from 'path';
import os from 'os';
import { exec } from 'child_process';
import { rimrafSync } from 'rimraf';
import { v4 as uuidv4 } from 'uuid'; // Import uuid for unique filenames
import axios from 'axios';
import { PassThrough } from 'stream';
import { createInterface } from 'readline';
import { manuallyTrackUsage } from '../middleware/subscription.js';

// Regex to find Base64 image strings wrapped in [[GRAPH:...]] or [[IMAGE:...]] - Keep this on backend too for safety
// Make sure this regex matches the one on the frontend.
const GRAPH_IMAGE_REGEX = /\[\[GRAPH:(data:image\/(?:png|jpeg|jpg|gif);base64,.*?)]]/g;
const CUSTOM_IMAGE_REGEX = /\[\[IMAGE:(data:image\/(?:png|jpeg|jpg|gif);base64,.*?)]]/g;
const TABLE_REGEX = /\[\[TABLE:(.*?)]]/g;

// Define image size mappings - increased for better visibility
const IMAGE_SIZES = {
  small: 4.0,    // Increased from 3.0
  medium: 5.5,   // Increased from 4.0
  large: 8.0     // Increased from 6.0
};

// Enhanced image processing function
const processImageInText = (text, imageMap, imageLayout = 'sideBySide', imageSize = 'medium') => {
  let processedText = text;
  const imageContainer = [];
  
  // Find all image patterns
  const allImageMatches = [];
  
  // Find GRAPH images
  let match;
  GRAPH_IMAGE_REGEX.lastIndex = 0;
  while ((match = GRAPH_IMAGE_REGEX.exec(text)) !== null) {
    allImageMatches.push({
      type: 'graph',
      match: match[0],
      base64Data: match[1],
      index: match.index
    });
  }
  
  // Find IMAGE images
  CUSTOM_IMAGE_REGEX.lastIndex = 0;
  while ((match = CUSTOM_IMAGE_REGEX.exec(text)) !== null) {
    allImageMatches.push({
      type: 'image',
      match: match[0],
      base64Data: match[1],
      index: match.index
    });
  }
  
  // Sort by index to maintain order
  allImageMatches.sort((a, b) => a.index - b.index);
  
  // Get dynamic image dimensions
  const dimensions = getImageDimensions(imageSize, imageLayout);
  
  // Process images and collect them
  for (const image of allImageMatches) {
    const localFilename = imageMap[image.base64Data];
    if (localFilename) {
      imageContainer.push({
        filename: localFilename,
        dimensions: dimensions,
        type: image.type
      });
      // Remove the image placeholder from text
      processedText = processedText.replace(image.match, '');
    }
  }
  
  return { processedText, imageContainer };
};

// Function to get image dimensions based on size and layout
const getImageDimensions = (imageSize = 'medium', imageLayout = 'sideBySide') => {
  const baseSize = IMAGE_SIZES[imageSize] || IMAGE_SIZES.medium;
  
  // For side-by-side layout, use the full requested size but adjust minipage width accordingly
  if (imageLayout === 'sideBySide') {
    return {
      width: baseSize,
      height: baseSize
    };
  } else {
    // For stacked layout, use the full requested size
    return {
      width: baseSize,
      height: baseSize
    };
  }
};

// Function to convert table data to LaTeX format
const convertTableToLatex = (tableData, tableSettings = {}, imageMap = {}, dimensions = { width: 4.0, height: 4.0 }) => {
  try {
    console.log('convertTableToLatex called with:', {
      tableData: tableData,
      tableDataType: typeof tableData,
      tableSettings: tableSettings,
      hasImageMap: !!imageMap,
      dimensions: dimensions
    });
    
    // Default table settings - simplified for new interface
    const defaultTableSettings = {
      customRowHeight: 1.5, // Row height multiplier
      customColumnWidth: 3.0, // Column width in cm
      textSize: 11, // Font size in points
      textPosition: 'top-left', // 'top-left', 'top-center', 'top-right'
      borderStyle: 'thin', // 'none', 'thin', 'thick', 'double'
      showHeaderRow: true, // Show header row styling
    };

    // Merge with provided settings
    const settings = { ...defaultTableSettings, ...tableSettings };
    
    // Clean up the table data string - remove any extra whitespace and fix malformed JSON
    let cleanData = tableData.trim();
    
    console.log('Raw table data received:', tableData);
    console.log('Cleaned table data:', cleanData);
    console.log('Table settings:', settings);
    
    // Try to parse as JSON first
    let parsed;
    try {
      parsed = JSON.parse(cleanData);
      console.log('Successfully parsed JSON:', parsed);
    } catch (parseError) {
      // If JSON parsing fails, try to fix common issues
      console.warn('Initial JSON parse failed, attempting to fix:', parseError);
      console.warn('Error at position:', parseError.message);
      
      // Try to fix unclosed brackets/braces
      const openBraces = (cleanData.match(/\{/g) || []).length;
      const closeBraces = (cleanData.match(/\}/g) || []).length;
      const openBrackets = (cleanData.match(/\[/g) || []).length;
      const closeBrackets = (cleanData.match(/\]/g) || []).length;
      
      console.log('Brace counts - Open:', openBraces, 'Close:', closeBraces);
      console.log('Bracket counts - Open:', openBrackets, 'Close:', closeBrackets);
      
      // Add missing closing brackets/braces
      if (openBrackets > closeBrackets) {
        cleanData += ']'.repeat(openBrackets - closeBrackets);
        console.log('Added missing closing brackets');
      }
      if (openBraces > closeBraces) {
        cleanData += '}'.repeat(openBraces - closeBraces);
        console.log('Added missing closing braces');
      }
      
      console.log('Fixed data:', cleanData);
      
      // Try parsing again
      try {
        parsed = JSON.parse(cleanData);
        console.log('Successfully parsed fixed JSON:', parsed);
      } catch (secondError) {
        console.warn('Failed to parse table data even after fixes:', secondError);
        console.warn('Raw table data:', tableData);
        
        // Try to extract data using regex as fallback
        const rowsMatch = cleanData.match(/"rows":(\d+)/);
        const colsMatch = cleanData.match(/"cols":(\d+)/);
        const dataMatch = cleanData.match(/"tableData":(\[.*?\])/);
        
        console.log('Regex matches - rows:', rowsMatch, 'cols:', colsMatch, 'data:', dataMatch);
        
        const rows = rowsMatch ? parseInt(rowsMatch[1]) : 2;
        const cols = colsMatch ? parseInt(colsMatch[1]) : 2;
        let data = [];
        
        if (dataMatch) {
          try {
            data = JSON.parse(dataMatch[1]);
            console.log('Successfully parsed tableData array:', data);
          } catch (e) {
            console.warn('Failed to parse tableData array:', e);
            data = Array(rows).fill().map(() => Array(cols).fill(''));
          }
        } else {
          data = Array(rows).fill().map(() => Array(cols).fill(''));
        }
        
        parsed = { rows, cols, tableData: data };
        console.log('Fallback parsed data:', parsed);
      }
    }
    
    const { rows = 2, cols = 2, tableData: data = [] } = parsed;
    
    // Initialize table data if empty
    const tableRows = data.length > 0 ? data : 
      Array(rows).fill().map(() => Array(cols).fill(''));
    
    // Helper functions for simplified settings
    const getTextAlignment = (position) => {
      switch (position) {
        case 'top-left': return 'l';
        case 'top-center': return 'c';
        case 'top-right': return 'r';
        default: return 'l';
      }
    };

    const getBorderStyle = (style) => {
      switch (style) {
        case 'none': return '';
        case 'thin': return '|';
        case 'thick': return '||';
        case 'double': return '||';
        default: return '|';
      }
    };

    const getFontSizeCommand = (size) => {
      if (size <= 10) return '\\small';
      if (size >= 12) return '\\large';
      return ''; // normal size
    };

    // Build the table LaTeX
    let latex = '';
    
    // Table environment with positioning
    latex += `\\begin{table}[H]\n\\centering\n`;
    
    // Apply font size
    const fontSizeCommand = getFontSizeCommand(settings.textSize);
    if (fontSizeCommand) {
      latex += `${fontSizeCommand}\n`;
    }
    
    // Apply row height multiplier
    latex += `\\renewcommand{\\arraystretch}{${settings.customRowHeight}}\n`;
    
    // Set cell padding based on text size
    const cellPadding = Math.max(2, settings.textSize * 0.2);
    latex += `\\setlength{\\tabcolsep}{${cellPadding}pt}\n`;
    
    // Column specification with custom width columns
    const borderChar = getBorderStyle(settings.borderStyle);
    const textAlignment = getTextAlignment(settings.textPosition);
    latex += `\\begin{tabular}{${borderChar}`;
    
    // Create columns with custom width and alignment
    for (let i = 0; i < cols; i++) {
      latex += `>{\\raggedright\\arraybackslash}p{${settings.customColumnWidth}cm}${borderChar}`;
    }
    latex += '}\n';
    
    // Table content
    for (let rowIndex = 0; rowIndex < tableRows.length; rowIndex++) {
      const row = tableRows[rowIndex];
      
      // Add horizontal line if borders are enabled
      if (settings.borderStyle !== 'none') {
        latex += '\\hline\n';
      }
      
      // Process row content
      const latexRow = row.map((cell, colIndex) => {
        let cellContent = (cell || '').toString();
        
        // Check if this cell contains an image
        const graphMatch = cellContent.match(/\[\[GRAPH:(data:image\/(?:png|jpeg|jpg|gif);base64,.*?)]]/);
        const imageMatch = cellContent.match(/\[\[IMAGE:(data:image\/(?:png|jpeg|jpg|gif);base64,.*?)]]/);
        
        if (graphMatch || imageMatch) {
          // Handle image in table cell
          const actualMatch = graphMatch || imageMatch;
          const base64Data = actualMatch[1];
          
          if (imageMap && imageMap[base64Data]) {
            const localFilename = imageMap[base64Data];
            // Use a reasonable image size based on column width
            const imageSize = Math.max(1.5, settings.customColumnWidth * 0.8);
            return `\\includegraphics[width=${imageSize}cm, height=${imageSize}cm, keepaspectratio]{${localFilename}}`;
          } else {
            return '[Image not found]';
          }
        } else {
          // Handle regular text/math content
          // First, process math expressions (don't escape $ in math mode)
          const mathProcessed = cellContent.replace(/\$([^$]+)\$/g, (match, mathContent) => {
            const cleanMath = mathContent.trim();
            return `$${cleanMath}$`;
          });
          
          // Then escape other special LaTeX characters, but preserve math expressions
          const segments = mathProcessed.split(/(\$[^$]+\$)/g);
          const escapedSegments = segments.map(segment => {
            if (segment.startsWith('$') && segment.endsWith('$')) {
              return segment;
            } else {
              return segment
                .replace(/\\/g, '\\textbackslash{}')
                .replace(/&/g, '\\&')
                .replace(/%/g, '\\%')
                .replace(/#/g, '\\#')
                .replace(/\^/g, '\\textasciicircum{}')
                .replace(/_/g, '\\_')
                .replace(/\{/g, '\\{')
                .replace(/\}/g, '\\}')
                .replace(/~/g, '\\textasciitilde{}');
            }
          });
          
          cellContent = escapedSegments.join('');
        }
        
        // Apply header styling for first row (only if header row is enabled)
        let formattedContent = cellContent || ' ';
        if (rowIndex === 0 && settings.showHeaderRow) {
          formattedContent = `\\textbf{${formattedContent}}`;
        }
        
        return formattedContent;
      }).join(' & ');
      
      latex += latexRow + ' \\\\\n';
    }
    
    // Final horizontal line if borders are enabled
    if (settings.borderStyle !== 'none') {
      latex += '\\hline\n';
    }
    
    // Close tabular and table
    latex += '\\end{tabular}\n';
    latex += '\\end{table}\n';
    
    console.log('Generated LaTeX table:', latex);
    console.log('Table settings used:', settings);
    console.log('Custom row height:', settings.customRowHeight);
    console.log('Custom column width:', settings.customColumnWidth);
    console.log('Text size:', settings.textSize);
    console.log('Text position:', settings.textPosition);
    console.log('Table dimensions:', { rows, cols });
    console.log('Table data:', tableRows);
    return latex;
  } catch (error) {
    console.warn('Error converting table to LaTeX:', error);
    console.warn('Error stack:', error.stack);
    console.warn('Raw table data:', tableData);
    console.warn('Table data type:', typeof tableData);
    console.warn('Table data length:', tableData ? tableData.length : 'null/undefined');
    // Return a simple fallback table with more info
    return `\\begin{table}[H]\n\\centering\n\\begin{tabular}{|c|c|}\n\\hline\nError & ${error.message.substring(0, 20)}... \\\\\n\\hline\n\\end{tabular}\n\\end{table}\n`;
  }
};

const processLatexOnBackend = (text, imageMap, imageLayout = 'sideBySide', imageSize = 'medium', pdfSettings = {}) => {
  let output = text;

  // Convert both actual newlines (\n) and escaped newlines (\\n) to LaTeX line breaks
  output = output.replace(/\\n|\n/g, ' \\\\ ');

  // Process tables first (before math processing to avoid conflicts)
  let tableProcessedOutput = '';
  const tableMatches = [];
  
  // Find all table matches using manual parsing for complex JSON
  let searchIndex = 0;
  while (searchIndex < output.length) {
    const tableStart = output.indexOf('[[TABLE:', searchIndex);
    if (tableStart === -1) break;
    
    // Find the matching closing brackets
    let braceCount = 0;
    let bracketCount = 0;
    let foundStart = false;
    let endIndex = -1;
    
    // Find the start of the JSON object (after "[[TABLE:")
    for (let i = tableStart + 8; i < output.length; i++) {
      if (output[i] === '{') {
        foundStart = true;
        braceCount = 1;
        break;
      }
    }
    
    if (foundStart) {
      // Count braces and brackets to find the end
      for (let i = tableStart + 9; i < output.length; i++) {
        if (output[i] === '{') {
          braceCount++;
        } else if (output[i] === '}') {
          braceCount--;
        } else if (output[i] === '[') {
          bracketCount++;
        } else if (output[i] === ']') {
          bracketCount--;
        }
        
        // Check if we've found the end of the JSON object
        if (braceCount === 0 && bracketCount >= 0 && output.slice(i, i+3) === '}]]') {
          endIndex = i + 3;
          break;
        }
      }
    }
    
    if (endIndex > 0) {
      const fullMatch = output.slice(tableStart, endIndex);
      const tableData = output.slice(tableStart + 8, endIndex - 2); // Remove [[TABLE: and ]]
      
      console.log('Found table match:', {
        fullMatch: fullMatch,
        extractedTableData: tableData,
        tableDataLength: tableData.length,
        startIndex: tableStart + 8,
        endIndex: endIndex - 2
      });
      
      tableMatches.push({
        match: fullMatch,
        tableData: tableData,
        index: tableStart
      });
      
      searchIndex = endIndex;
    } else {
      searchIndex = tableStart + 8; // Skip this malformed table
    }
  }
  
  // Sort by index to maintain order
  tableMatches.sort((a, b) => a.index - b.index);
  
  // Process tables and replace them with LaTeX
  let currentIndex = 0;
  for (const tableMatch of tableMatches) {
    // Add text before the table
    tableProcessedOutput += output.slice(currentIndex, tableMatch.index);
    
    // Add the converted table LaTeX
    const tableSettings = pdfSettings.tableSettings || {};
    const dimensions = getImageDimensions(imageSize, imageLayout);
    const tableLatex = convertTableToLatex(tableMatch.tableData, tableSettings, imageMap, dimensions);
    tableProcessedOutput += tableLatex;
    
    currentIndex = tableMatch.index + tableMatch.match.length;
  }
  
  // Add remaining text
  tableProcessedOutput += output.slice(currentIndex);
  output = tableProcessedOutput;

  // Process math (assuming $...$ syntax)
  const segments = output.split(/\$/g);
  let mathProcessedOutput = '';
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    if (i % 2 === 1) {
      if (segment.trim() !== '') {
        mathProcessedOutput += `$${segment}$`;
      }
    } else {
      mathProcessedOutput += segment;
    }
  }
  output = mathProcessedOutput;

  // Container-based approach: Collect all images first
  const imageContainer = [];
  
  // Find all images (both GRAPH and IMAGE)
  const allImageMatches = [];
  
  // Find GRAPH images
  let match;
  GRAPH_IMAGE_REGEX.lastIndex = 0; // Reset regex
  while ((match = GRAPH_IMAGE_REGEX.exec(output)) !== null) {
    allImageMatches.push({
      type: 'graph',
      match: match[0],
      base64Data: match[1],
      index: match.index
    });
  }
  
  // Find IMAGE images
  CUSTOM_IMAGE_REGEX.lastIndex = 0; // Reset regex
  while ((match = CUSTOM_IMAGE_REGEX.exec(output)) !== null) {
    allImageMatches.push({
      type: 'image',
      match: match[0],
      base64Data: match[1],
      index: match.index
    });
  }
  
  // Sort by index to maintain order
  allImageMatches.sort((a, b) => a.index - b.index);
  
  // Get dynamic image dimensions based on size and layout settings
  const dimensions = getImageDimensions(imageSize, imageLayout);

  // Step 1: Process images that are NOT within tables
  let processedOutput = output;
  for (const image of allImageMatches) {
    const localFilename = imageMap[image.base64Data];
    if (localFilename) {
      // Check if this image is within a table (already processed)
      const imagePosition = image.index;
      let isInTable = false;
      
      // Check if the image is within any table boundaries
      for (const tableMatch of tableMatches) {
        if (imagePosition > tableMatch.index && imagePosition < tableMatch.index + tableMatch.match.length) {
          isInTable = true;
          break;
        }
      }
      
      if (!isInTable) {
        // Add to container for later processing (only if not in table)
        imageContainer.push({
          filename: localFilename,
          dimensions: dimensions
        });
        // Remove the image placeholder from text (only if not in table)
        processedOutput = processedOutput.replace(image.match, '');
      }
    }
  }
  output = processedOutput;

  // Step 2: Clean up any extra whitespace or line breaks left behind
  output = output.replace(/\s*\\\\\s*\\\\\s*/g, ' \\\\ '); // Clean up multiple line breaks
  output = output.replace(/\s*\\\\\s*$/g, ''); // Remove trailing line breaks
  output = output.replace(/^\s*\\\\\s*/g, ''); // Remove leading line breaks
  
  // Step 3: Arrange all images in the container based on layout
  if (imageContainer.length > 0) {
    let imageLatex = '';
    
    if (imageLayout === 'stacked' || imageContainer.length === 1) {
      // Stack all images vertically
      for (const image of imageContainer) {
        imageLatex += `\\begin{figure}[H]\n\\centering\n\\includegraphics[width=${image.dimensions.width}cm, height=${image.dimensions.height}cm, keepaspectratio]{${image.filename}}\n\\end{figure}\n`;
      }
    } else {
      // Side-by-side layout: group images in pairs
      for (let i = 0; i < imageContainer.length; i += 2) {
        const image1 = imageContainer[i];
        const image2 = imageContainer[i + 1];
        
        if (image2) {
          // Two images side by side
          let minipageWidth = '0.45'; // Default for medium images
          if (imageSize === 'small') {
            minipageWidth = '0.48'; // More space for small images
          } else if (imageSize === 'large') {
            minipageWidth = '0.40'; // Less space for large images to ensure they fit
          }
          
          imageLatex += `\\begin{figure}[H]\n\\centering\n\\begin{minipage}[t]{${minipageWidth}\\textwidth}\n\\centering\n\\includegraphics[width=${image1.dimensions.width}cm, height=${image1.dimensions.height}cm, keepaspectratio]{${image1.filename}}\n\\end{minipage}\n\\hfill\n\\begin{minipage}[t]{${minipageWidth}\\textwidth}\n\\centering\n\\includegraphics[width=${image2.dimensions.width}cm, height=${image2.dimensions.height}cm, keepaspectratio]{${image2.filename}}\n\\end{minipage}\n\\end{figure}\n`;
        } else {
          // Single image
          imageLatex += `\\begin{figure}[H]\n\\centering\n\\includegraphics[width=${image1.dimensions.width}cm, height=${image1.dimensions.height}cm, keepaspectratio]{${image1.filename}}\n\\end{figure}\n`;
        }
      }
    }
    
    // Step 4: Append all images to the processed text
    processedOutput += imageLatex;
  }
  
  return processedOutput;
};

async function getLatexFromGemini(title, questions) {
  return new Promise(async (resolve, reject) => {
    let fullLatexResponse = '';

    const writtenResponseQuestions = questions.filter(
      (q) => !q.choices || q.choices.length === 0
    );

    const contents = [
      {
        role: 'user',
        parts: [
          {
            text: `Please generate LaTeX solutions to the following written-response questions below.
            For each question, start with a \\question command containing the question text.
            Immediately after each question, you MUST provide its solution by wrapping it in a \\begin{solution}<answer>\\end{solution} environment.
            It is critical that you use the 'solution' environment. Do NOT use commands like \\answer or any other method.
            Do NOT include the LaTeX preamble (e.g., \\documentclass), \\begin{document}, \\end{document}, \\begin{questions}, or \\end{questions}.
            Also note that lines are spaced by \\par (and not \\newline).
            Here are the written-response questions in JSON format:
            ${JSON.stringify(writtenResponseQuestions, null, 2)}`,
          },
        ],
      },
    ];

    try {
      const geminiApiKey = process.env.GEMINI_API_KEY;
      if (!geminiApiKey) {
        throw new Error('GEMINI_API_KEY is not set.');
      }

      const geminiResponse = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:streamGenerateContent?alt=sse&key=${geminiApiKey}`,
        {
          contents: contents,
        },
        {
          headers: { 'Content-Type': 'application/json' },
          responseType: 'stream',
        }
      );

      const geminiStream = geminiResponse.data;
      const rl = createInterface({
        input: geminiStream,
        output: new PassThrough(),
        crlfDelay: Infinity,
      });

      rl.on('line', (line) => {
        if (line.startsWith('data: ')) {
          const jsonString = line.substring(6).trim();
          if (jsonString === '[{}]' || jsonString === '') return;
          try {
            const data = JSON.parse(jsonString);
            const textPart = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (textPart) {
              fullLatexResponse += textPart;
            }
          } catch (e) {
            console.error('Error parsing SSE data chunk:', e, 'Chunk:', line);
          }
        }
      });

      rl.on('close', () => {
        resolve(fullLatexResponse);
      });

      geminiStream.on('error', (err) => {
        reject(new Error(`Failed to stream response from API: ${err.message}`));
      });
    } catch (error) {
      reject(new Error(`Failed to initiate Gemini API request: ${error.message}`));
    }
  });
}

export const generatePdf = async (req, res) => {
  console.log('PDF Generation Request Body:', JSON.stringify(req.body, null, 2));
  const { title, pdfSettings = {}, questions, spacings, base64Images } = req.body; // Expect full data now
  let tempDir;

  try {
    // Validate required fields
    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      throw new Error('Questions array is required and must not be empty');
    }
    
    
    console.log('Processing PDF generation with:', {
      title: title || 'No title',
      questionsCount: questions.length,
      hasSpacings: !!spacings,
      hasBase64Images: !!(base64Images && base64Images.length > 0)
    });
    
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'latex-'));
    const imageMap = {}; // To store mapping of original base64 string to local filename

    // 1. Process Base64 Images and save them locally
    if (base64Images && base64Images.length > 0) {
      for (const base64String of base64Images) {
        const matches = base64String.match(/^data:image\/([a-zA-Z0-9]+);base64,(.*)$/);
        if (!matches || matches.length < 3) {
          console.warn(`Invalid Base64 image format encountered, skipping: ${base64String.substring(0, 50)}...`);
          continue;
        }
        const imageType = matches[1];
        const base64Data = matches[2];

        const filename = `image_${uuidv4()}.${imageType}`; // Changed from graph_ to image_
        const imageFilePath = path.join(tempDir, filename);

        fs.writeFileSync(imageFilePath, base64Data, { encoding: 'base64' });
        imageMap[base64String] = filename; // Map original base64 to local filename
      }
    }

    // 1.5. Copy numerical answer box image to temp directory
    const numericalAnswerBoxPath = path.join(process.cwd(), '..', 'public', 'numerical-answer-box.png');
    const tempNumericalAnswerBoxPath = path.join(tempDir, 'numerical-answer-box.png');
    if (fs.existsSync(numericalAnswerBoxPath)) {
      fs.copyFileSync(numericalAnswerBoxPath, tempNumericalAnswerBoxPath);
    } else {
      console.warn('Numerical answer box image not found at:', numericalAnswerBoxPath);
    }

    // 2. Generate LaTeX code with local image filenames using comprehensive settings
    const {
      showTitle = true,
      customHeader = '',
      imageLayout = 'sideBySide',
      imageSize = 'medium',
      showStudentName = true,
      showStudentId = false,
      showDate = false,
      showClass = false,
      customStudentFields = [],
      showQuestionNumbers = true,
      questionNumberStyle = 'numeric',
      spacing = 'normal',
      instructions = '',
      showInstructions = false,
      footer = '',
      showFooter = false,
      fontSize = 'normal',
      margins = 'normal',
      showPageNumbers = true
    } = pdfSettings;

    // Determine margin size
    const marginSize = margins === 'narrow' ? '0.5in' : margins === 'wide' ? '1.5in' : '1in';
    
    // Determine font size
    const fontSizeClass = fontSize === 'small' ? '10pt' : fontSize === 'large' ? '12pt' : '11pt';

    let latexCoreCode = `\\documentclass[${fontSizeClass}]{exam}
\\usepackage[margin=${marginSize}]{geometry}
\\usepackage{amsmath}
\\usepackage{amssymb}
\\usepackage{amsfonts}
\\usepackage{graphicx} % Add graphicx package for images
\\usepackage{float} % For [H] placement option
\\usepackage{array} % For advanced column specifications
\\usepackage{ragged2e} % For better ragged text commands
\\usepackage{needspace} % For preventing page breaks within questions`;

    // Add page numbering settings using exam class features
    if (showPageNumbers) {
      latexCoreCode += `
\\pagestyle{headandfoot}
\\runningfooter{}{\\thepage}{}
\\firstpagefooter{}{\\thepage}{}`;
    } else {
      latexCoreCode += `
\\pagestyle{empty} % No page numbers`;
    }

    latexCoreCode += `

\\begin{document}

`;
    
    // Build student information header with symmetrical spacing
    const studentFields = [];
    if (showStudentName) studentFields.push('\\textbf{Name:} \\underline{\\hspace{3.5cm}}');
    if (showStudentId) studentFields.push('\\textbf{ID:} \\underline{\\hspace{3.5cm}}');
    if (showDate) studentFields.push('\\textbf{Date:} \\underline{\\hspace{3.5cm}}');
    if (showClass) studentFields.push('\\textbf{Class:} \\underline{\\hspace{3.5cm}}');
    
    // Add custom fields with consistent spacing
    customStudentFields.forEach(field => {
      studentFields.push(`\\textbf{${field}:} \\underline{\\hspace{3.5cm}}`);
    });

    // Create header layout if we have student fields or custom header
    if (studentFields.length > 0 || (customHeader && customHeader.trim())) {
      latexCoreCode += `\\noindent
\\begin{minipage}{0.6\\textwidth}`;
      
      // Add custom header if provided (left side)
      if (customHeader && customHeader.trim()) {
        latexCoreCode += `\\textbf{${customHeader.trim()}}`;
      } else {
        latexCoreCode += `\\phantom{.}`; // Empty space to maintain alignment
      }
      
      latexCoreCode += `\\end{minipage}%
\\begin{minipage}{0.4\\textwidth}
\\raggedleft
${studentFields.join(' \\\\[0.3em] ')}
\\end{minipage}

\\vspace{0.8cm}
`;
    }
    
    // Add title if enabled
    if (showTitle && title) {
      latexCoreCode += `\\begin{center}\n\\Large {${title}}\n\\end{center}\n\n`;
    }

    // Add instructions if enabled
    if (showInstructions && instructions.trim()) {
      latexCoreCode += `\\textbf{Instructions:} ${instructions.trim()}

\\vspace{0.3cm}
`;
    }

    // Configure question numbering
    if (showQuestionNumbers) {
      if (questionNumberStyle === 'alphabetic') {
        latexCoreCode += `\\renewcommand{\\thequestion}{\\alph{question}}
`;
      } else if (questionNumberStyle === 'roman') {
        latexCoreCode += `\\renewcommand{\\thequestion}{\\roman{question}}
`;
      }
      // numeric is default, no need to change
    }

    latexCoreCode += '\\begin{questions}\n';

    // Sort questions by type: 1. multiple choice, 2. numeric response, 3. written response
    const sortedQuestions = [...questions].sort((a, b) => {
      const getTypeOrder = (question) => {
        if (question.choices && question.choices.length > 0) return 1; // Multiple choice
        if (question.questionType === 'NR' || question.type === 'NR') return 2; // Numeric response
        if (question.questionType === 'WR' || question.type === 'WR') return 3; // Written response
        return 4; // Unknown/unclassified type
      };
      return getTypeOrder(a) - getTypeOrder(b);
    });

    sortedQuestions.forEach((question, index) => {
        let content = '';
        
        // Add needspace command to prevent question splitting across pages
        // Calculate approximate space needed based on question content and choices
        let estimatedLines = 3; // Base lines for question text
        if (question.choices && question.choices.length > 0) {
          estimatedLines += question.choices.length + 2; // Additional lines for choices
        }
        
        // Add extra space for spacing settings
        const userSpacing = spacings[question._id];
        if (userSpacing) {
          estimatedLines += Math.ceil(userSpacing.lines);
        } else if (spacing === 'spacious') {
          estimatedLines += 2;
        }
        
        // Use needspace to ensure the question fits on the current page
        // Convert lines to LaTeX length (approximately 1.2em per line)
        const spaceNeeded = Math.max(estimatedLines * 1.5, 4); // Minimum 4em
        content += `\\needspace{${spaceNeeded}em}\n`;
        
        // Check if this is a numerical response question
        const isNumericalResponse = question.questionType === 'NR' || question.type === 'NR';
        
        if (isNumericalResponse) {
            // For numerical response questions, add the question and then the answer box image below, left-aligned
            content += `\\question ${processLatexOnBackend(question.question, imageMap, imageLayout, imageSize, pdfSettings)}\n`;
            content += `\\vspace{0.5em}\n`;
            content += `\\begin{flushleft}\n`;
            content += `\\includegraphics[width=0.12\\textwidth]{numerical-answer-box.png}\n`;
            content += `\\end{flushleft}\n`;
        } else {
            // Regular question format
            content += `\\question ${processLatexOnBackend(question.question, imageMap, imageLayout, imageSize, pdfSettings)}\n`;
        }

        if (question.choices && question.choices.length > 0) {
            content += '\\begin{choices}\n';
            question.choices.forEach((choice) => {
              content += `\t\\choice ${processLatexOnBackend(choice, imageMap, imageLayout, imageSize, pdfSettings)}\n`;
            });
            content += '\\end{choices}\n';
        }

        // Apply spacing settings
        let spacingMultiplier = 1.5; // normal
        if (spacing === 'normal') spacingMultiplier = 1.5;
        else if (spacing === 'spacious') spacingMultiplier = 2.0;
        
        if (userSpacing) {
          content += `\\vspace{${userSpacing.lines * spacingMultiplier}em}\n\n`;
        } else if (spacing === 'spacious') {
          content += `\\vspace{1em}\n\n`;
        }
        
        latexCoreCode += content;
    });

    latexCoreCode += '\\end{questions}\n';

    // Add footer if enabled
    if (showFooter && footer.trim()) {
      latexCoreCode += `\\vfill
\\begin{center}
\\textit{${footer.trim()}}
\\end{center}
`;
    }

    latexCoreCode += '\\end{document}';
    latexCoreCode = latexCoreCode.replace(/\u200B/g, ''); // Remove ZWSP

    const texFilePath = path.join(tempDir, 'document.tex');
    fs.writeFileSync(texFilePath, latexCoreCode, 'utf8'); // Write the final LaTeX code
    
    // Log the generated LaTeX for debugging
    console.log('Generated LaTeX code length:', latexCoreCode.length);
    console.log('LaTeX preview (first 500 chars):', latexCoreCode.substring(0, 500));

    // 3. Compile LaTeX
    await new Promise((resolve, reject) => {
      exec(
        `cd "${tempDir}" && pdflatex -interaction=nonstopmode -halt-on-error document.tex`,
        {
          timeout: 30000,
        },
        (error, stdout, stderr) => {
          // Always log compilation details
          // console.log('LaTeX output:', stdout);
          console.error('LaTeX errors:', stderr);
          
          if (error) {
            reject(new Error(`PDF generation failed. Please try again.`));
            return;
          }
          resolve();
        }
      );
    });

    // 4. Send PDF back
    const pdfFilePath = path.join(tempDir, 'document.pdf');

    if (!fs.existsSync(pdfFilePath)) {
      throw new Error('PDF generation failed. Please try again.');
    }

    const fileStream = fs.createReadStream(pdfFilePath);

    fileStream.on('open', () => {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=document.pdf');
      res.setHeader('Content-Length', fs.statSync(pdfFilePath).size);
      fileStream.pipe(res);
    });

    fileStream.on('error', (err) => {
      console.error('Stream error:', err);
      if (!res.headersSent) res.status(500).json({ error: 'Unable to generate PDF. Please try again.' });
    });

    res.on('finish', () => {
      rimrafSync(tempDir, { maxRetries: 3 });
      console.log('Cleanup completed');
      
      // Track usage after successful PDF generation
      if (req.usageTracking) {
        manuallyTrackUsage(
          req.usageTracking.userId,
          req.usageTracking.limitType,
          req.usageTracking.incrementAmount
        ).catch(error => {
          console.error('Error tracking usage after PDF generation:', error);
        });
      }
    });

  } catch (error) {
    console.error('Overall generation process error:', error);
    if (tempDir) rimrafSync(tempDir, { maxRetries: 3 });
    if (!res.headersSent) {
      res.status(500).json({
        error: error.message.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '')
      });
    }
  }
};

export const generateSolutionKey = async (req, res) => {
  console.log('Solution Key Generation Request Body:', JSON.stringify(req.body, null, 2));
  const { title, pdfSettings = {}, questions, spacings, base64Images } = req.body;
  
  let tempDir;

  try {
    // Validate required fields
    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      throw new Error('Questions array is required and must not be empty');
    }
    
    console.log('Processing Solution Key generation with:', {
      title: title || 'No title',
      questionsCount: questions.length,
      hasSpacings: !!spacings,
      hasBase64Images: !!(base64Images && base64Images.length > 0)
    });
    
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'latex-'));
    const imageMap = {};

    if (base64Images && base64Images.length > 0) {
      for (const base64String of base64Images) {
        const matches = base64String.match(/^data:image\/([a-zA-Z0-9]+);base64,(.*)$/);
        if (!matches || matches.length < 3) {
          console.warn(`Invalid Base64 image format encountered, skipping: ${base64String.substring(0, 50)}...`);
          continue;
        }
        const imageType = matches[1];
        const base64Data = matches[2];
        const filename = `graph_${uuidv4()}.${imageType}`;
        const imageFilePath = path.join(tempDir, filename);
        fs.writeFileSync(imageFilePath, base64Data, { encoding: 'base64' });
        imageMap[base64String] = filename;
      }
    }

    // Use the same comprehensive settings for solution key
    const {
      showTitle = true,
      customHeader = '',
      imageLayout = 'sideBySide',
      imageSize = 'medium',
      showStudentName = true,
      showStudentId = false,
      showDate = false,
      showClass = false,
      customStudentFields = [],
      showQuestionNumbers = true,
      questionNumberStyle = 'numeric',
      instructions = '',
      showInstructions = false,
      footer = '',
      showFooter = false,
      fontSize = 'normal',
      margins = 'normal',
      showPageNumbers = true
    } = pdfSettings;

    // Sort questions by type: 1. multiple choice, 2. numeric response, 3. written response
    const sortedQuestions = [...questions].sort((a, b) => {
      const getTypeOrder = (question) => {
        if (question.choices && question.choices.length > 0) return 1; // Multiple choice
        if (question.questionType === 'NR' || question.type === 'NR') return 2; // Numeric response
        if (question.questionType === 'WR' || question.type === 'WR') return 3; // Written response
        return 4; // Unknown/unclassified type
      };
      return getTypeOrder(a) - getTypeOrder(b);
    });

    const multipleChoiceQuestions = sortedQuestions.filter(
      (q) => q.choices && q.choices.length > 0
    );
    const writtenResponseQuestions = sortedQuestions.filter(
      (q) => q.questionType === 'WR' || q.type === 'WR'
    );

    let mcLatex = '';
    multipleChoiceQuestions.forEach((question) => {
      // Add needspace command to prevent question splitting across pages
      // Calculate approximate space needed for question + choices + solution
      let estimatedLines = 3; // Base lines for question text
      estimatedLines += question.choices.length + 2; // Lines for choices
      estimatedLines += question.choices.length + 4; // Additional lines for solution
      
      // Use needspace to ensure the question fits on the current page
      const spaceNeeded = Math.max(estimatedLines * 1.5, 6); // Minimum 6em for solution
      mcLatex += `\\needspace{${spaceNeeded}em}\n`;
      
      mcLatex += `\\question ${processLatexOnBackend(question.question, imageMap, imageLayout, imageSize, pdfSettings)}\n`;
      mcLatex += '\\begin{solution}\n';
      // Use enumerate with custom labels for full control over highlighting.
      mcLatex += '\\begin{enumerate}\n';
      question.choices.forEach((choice, index) => {
        const processedChoice = processLatexOnBackend(choice, imageMap, imageLayout, imageSize, pdfSettings);
        const letter = String.fromCharCode(97 + index);

        if (index === question.answerIndex) {
          // Manually bold both text and math for the correct choice.
          const segments = processedChoice.split('$');
          let boldedChoice = '';
          for (let i = 0; i < segments.length; i++) {
            if (i % 2 === 0) { // Text part
              if (segments[i]) boldedChoice += `\\textbf{${segments[i]}}`;
            } else { // Math part
              boldedChoice += `$\\bm{${segments[i]}}$`;
            }
          }
          mcLatex += `\t\\item[\\textbf{${letter})}] ${boldedChoice}\\par\n`;
        } else {
          mcLatex += `\t\\item[${letter})] ${processedChoice}\\par\n`;
        }
      });
      mcLatex += '\\end{enumerate}\n';
      mcLatex += '\\end{solution}\n\n';
    });

    const geminiSolutionsLatex = writtenResponseQuestions.length > 0
      ? await getLatexFromGemini(title, writtenResponseQuestions)
      : '';
    console.log('Gemini Solutions LaTeX:', geminiSolutionsLatex);
    const cleanedGeminiOutput = geminiSolutionsLatex.replace(/^```(?:latex)?\s*|```\s*$/g, '').trim();

    // Determine margin size and font size
    const marginSize = margins === 'narrow' ? '0.5in' : margins === 'wide' ? '1.5in' : '1in';
    const fontSizeClass = fontSize === 'small' ? '10pt' : fontSize === 'large' ? '12pt' : '11pt';

    let finalLatexCode = `\\documentclass[${fontSizeClass}]{exam}
\\printanswers
\\usepackage[margin=${marginSize}]{geometry}
\\usepackage{amsmath}
\\usepackage{amssymb}
\\usepackage{amsfonts}
\\usepackage{graphicx}
\\usepackage{float}
\\usepackage{bm}
\\usepackage{array} % For advanced column specifications
\\usepackage{ragged2e} % For better ragged text commands
\\usepackage{needspace} % For preventing page breaks within questions`;

    // Add page numbering settings using exam class features
    if (showPageNumbers) {
      finalLatexCode += `
\\pagestyle{headandfoot}
\\runningfooter{}{\\thepage}{}
\\firstpagefooter{}{\\thepage}{}`;
    } else {
      finalLatexCode += `
\\pagestyle{empty} % No page numbers`;
    }

    finalLatexCode += `
\\begin{document}

`;

    // Build student information header with symmetrical spacing (same as regular PDF)
    const studentFields = [];
    if (showStudentName) studentFields.push('\\textbf{Name:} \\underline{\\hspace{3.5cm}}');
    if (showStudentId) studentFields.push('\\textbf{ID:} \\underline{\\hspace{3.5cm}}');
    if (showDate) studentFields.push('\\textbf{Date:} \\underline{\\hspace{3.5cm}}');
    if (showClass) studentFields.push('\\textbf{Class:} \\underline{\\hspace{3.5cm}}');
    
    customStudentFields.forEach(field => {
      studentFields.push(`\\textbf{${field}:} \\underline{\\hspace{3.5cm}}`);
    });

    // Create header layout if we have student fields or custom header
    if (studentFields.length > 0 || (customHeader && customHeader.trim())) {
      finalLatexCode += `\\noindent
\\begin{minipage}{0.6\\textwidth}`;
      
      if (customHeader && customHeader.trim()) {
        finalLatexCode += `\\textbf{${customHeader.trim()}}`;
      } else {
        finalLatexCode += `\\phantom{.}`;
      }
      
      finalLatexCode += `\\end{minipage}%
\\begin{minipage}{0.4\\textwidth}
\\raggedleft
${studentFields.join(' \\\\[0.3em] ')}
\\end{minipage}

\\vspace{0.8cm}

`;
    }

    // Add title if enabled
    if (showTitle && title) {
      finalLatexCode += `\\begin{center}
\\Large{${title} - Solution Key}
\\end{center}

`;
    }

    // Add instructions if enabled
    if (showInstructions && instructions.trim()) {
      finalLatexCode += `\\textbf{Instructions:} ${instructions.trim()}

\\vspace{0.3cm}
`;
    }

    // Configure question numbering
    if (showQuestionNumbers) {
      if (questionNumberStyle === 'alphabetic') {
        finalLatexCode += `\\renewcommand{\\thequestion}{\\alph{question}}
`;
      } else if (questionNumberStyle === 'roman') {
        finalLatexCode += `\\renewcommand{\\thequestion}{\\roman{question}}
`;
      }
    }

    finalLatexCode += `\\begin{questions}
${mcLatex}
${cleanedGeminiOutput}
\\end{questions}

`;

    // Add footer if enabled
    if (showFooter && footer.trim()) {
      finalLatexCode += `\\vfill
\\begin{center}
\\textit{${footer.trim()}}
\\end{center}
`;
    }

    finalLatexCode += '\\end{document}';

    const texFilePath = path.join(tempDir, 'document.tex');
    fs.writeFileSync(texFilePath, finalLatexCode.replace(/\u200B/g, ''), 'utf8');

    await new Promise((resolve, reject) => {
      exec(
        `cd "${tempDir}" && pdflatex -interaction=nonstopmode -halt-on-error document.tex`,
        { timeout: 30000 },
        (error, stdout, stderr) => {
          console.log('LaTeX output:', stdout);
          console.error('LaTeX errors:', stderr);
          if (error) {
            console.error('LaTeX compilation error:', error);
            reject(new Error(`PDF generation failed: ${stderr || error.message}. Please try again.`));
            return;
          }
          resolve();
        }
      );
    });

    const pdfFilePath = path.join(tempDir, 'document.pdf');
    if (!fs.existsSync(pdfFilePath)) {
      throw new Error('PDF generation failed. Please try again.');
    }

    const fileStream = fs.createReadStream(pdfFilePath);
    fileStream.on('open', () => {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=solution_key.pdf');
      res.setHeader('Content-Length', fs.statSync(pdfFilePath).size);
      fileStream.pipe(res);
    });

    fileStream.on('error', (err) => {
      console.error('Stream error:', err);
      if (!res.headersSent) res.status(500).json({ error: 'Unable to generate PDF. Please try again.' });
    });

    res.on('finish', () => {
      rimrafSync(tempDir, { maxRetries: 3 });
      console.log('Cleanup completed');
      
      // Track usage after successful PDF generation
      if (req.usageTracking) {
        manuallyTrackUsage(
          req.usageTracking.userId,
          req.usageTracking.limitType,
          req.usageTracking.incrementAmount
        ).catch(error => {
          console.error('Error tracking usage after PDF generation:', error);
        });
      }
    });

  } catch (error) {
    console.error('Overall generation process error:', error);
    if (tempDir) rimrafSync(tempDir, { maxRetries: 3 });
    if (!res.headersSent) {
      res.status(500).json({
        error: error.message.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '')
      });
    }
  }
};