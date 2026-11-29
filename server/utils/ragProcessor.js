import axios from 'axios';
import pdf from 'pdf-parse/lib/pdf-parse.js';
// import CurriculumChunk from '../models/CurriculumChunk.js'; // Disabled - not storing chunks anymore
// import stringSimilarity from 'string-similarity'; // Disabled - not using similarity search anymore

export const extractTextFromPdfBuffer = async (pdfBuffer) => {
  const data = await pdf(pdfBuffer);
  return data.text || '';
};

/* ============================================================================
 * EMBEDDING AND CHUNKING FUNCTIONS - CURRENTLY DISABLED
 * 
 * These functions are kept for potential future use if chunk-based RAG
 * is needed again. The system now uses topic/keyword extraction instead.
 * ============================================================================ */

// const DEFAULT_MAX_CHARS = 1200;
// const MIN_CHARS = 300;

// export const chunkTextIntoParagraphs = (text, options = {}) => {
//   const maxChars = options.maxChars || DEFAULT_MAX_CHARS;
//   const minChars = options.minChars || MIN_CHARS;

//   const rawParas = text
//     .split(/\n{2,}/)
//     .map(p => p.replace(/\s+/g, ' ').trim())
//     .filter(Boolean);

//   const chunks = [];
//   let current = '';
//   for (const para of rawParas) {
//     if (para.length > maxChars) {
//       // Hard wrap long paragraphs
//       for (let i = 0; i < para.length; i += maxChars) {
//         const slice = para.slice(i, i + maxChars).trim();
//         if (slice) chunks.push(slice);
//       }
//       continue;
//     }

//     if (!current) {
//       current = para;
//       continue;
//     }

//     if ((current.length + 1 + para.length) <= maxChars) {
//       current = `${current}\n\n${para}`;
//     } else {
//       chunks.push(current);
//       current = para;
//     }
//   }
//   if (current) chunks.push(current);

//   // Merge tiny chunks forward where possible
//   const merged = [];
//   for (const chunk of chunks) {
//     if (merged.length === 0) {
//       merged.push(chunk);
//       continue;
//     }
//     const last = merged[merged.length - 1];
//     if (last.length < minChars && (last.length + 2 + chunk.length) <= maxChars) {
//       merged[merged.length - 1] = `${last}\n\n${chunk}`;
//     } else {
//       merged.push(chunk);
//     }
//   }
//   return merged;
// };

// const GEMINI_EMBEDDING_MODEL = 'text-embedding-004';

// export const embedTextsWithGemini = async (texts, apiKey) => {
//   if (!apiKey) throw new Error('GEMINI_API_KEY is not set');
//   if (!Array.isArray(texts) || texts.length === 0) return [];

//   // Google batch endpoint accepts multiple contents
//   const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_EMBEDDING_MODEL}:batchEmbedContents?key=${apiKey}`;

//   // Batch requests to avoid oversized payloads
//   const batchSize = 96; // safe batch size
//   const embeddings = [];
//   for (let i = 0; i < texts.length; i += batchSize) {
//     const batch = texts.slice(i, i + batchSize);
//     const request = {
//       requests: batch.map(t => ({
//         model: `models/${GEMINI_EMBEDDING_MODEL}`,
//         content: { parts: [{ text: t }]} 
//       }))
//     };
//     const resp = await axios.post(url, request, { headers: { 'Content-Type': 'application/json' } });
//     const vectors = (resp.data?.embeddings || []).map(e => e.values || []);
//     embeddings.push(...vectors);
//   }
//   return embeddings;
// };

/**
 * Extract topics, keywords, chapters, units, and theorems from curriculum text using Gemini
 */
export const extractCurriculumTopicsWithGemini = async (text, apiKey) => {
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set');
  if (!text || text.trim().length === 0) {
    return { topics: [], keywords: [], chapters: [], units: [], theorems: [] };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${apiKey}`;
  
  const prompt = `Analyze the following curriculum/course material and extract:
1. Main topics covered in the course
2. Important keywords and terms
3. Chapter names or titles
4. Units or sections
5. Theorems, laws, or principles mentioned

Return ONLY a valid JSON object with this exact structure (no markdown, no code blocks, just raw JSON):
{
  "topics": ["topic1", "topic2", ...],
  "keywords": ["keyword1", "keyword2", ...],
  "chapters": ["chapter1", "chapter2", ...],
  "units": ["unit1", "unit2", ...],
  "theorems": ["theorem1", "theorem2", ...]
}

Curriculum text:
${text.substring(0, 50000)}`; // Limit to first 50k chars to stay within token limits

  try {
    const response = await axios.post(url, {
      contents: [{
        parts: [{ text: prompt }]
      }]
    }, {
      headers: { 'Content-Type': 'application/json' }
    });

    const generatedText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    
    // Try to extract JSON from the response (in case it's wrapped in markdown)
    let jsonText = generatedText.trim();
    const jsonMatch = generatedText.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1];
    } else if (generatedText.includes('```')) {
      // Try to extract any code block
      const codeMatch = generatedText.match(/```[\s\S]*?\n([\s\S]*?)\n```/);
      if (codeMatch) {
        jsonText = codeMatch[1];
      }
    }
    
    const parsed = JSON.parse(jsonText);
    
    return {
      topics: Array.isArray(parsed.topics) ? parsed.topics : [],
      keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
      chapters: Array.isArray(parsed.chapters) ? parsed.chapters : [],
      units: Array.isArray(parsed.units) ? parsed.units : [],
      theorems: Array.isArray(parsed.theorems) ? parsed.theorems : []
    };
  } catch (err) {
    console.error('Topic extraction failed:', err?.response?.data || err?.message || err);
    return { topics: [], keywords: [], chapters: [], units: [], theorems: [] };
  }
};

export const indexCurriculumPdfBuffer = async ({
  pdfBuffer,
  curriculumFileDoc,
  courseId,
  userId,
  geminiApiKey
}) => {
  const text = await extractTextFromPdfBuffer(pdfBuffer);
  if (!text || text.trim().length === 0) return { topicsExtracted: false };
  
  // Extract topics, keywords, chapters, units, and theorems using Gemini 2.0 Flash Lite
  let topicsData = { topics: [], keywords: [], chapters: [], units: [], theorems: [] };
  try {
    topicsData = await extractCurriculumTopicsWithGemini(text, geminiApiKey);
    console.log('Extracted curriculum metadata:', topicsData);
    
    // Update the curriculum file document with extracted topics
    await curriculumFileDoc.constructor.findByIdAndUpdate(
      curriculumFileDoc._id,
      {
        topics: topicsData.topics,
        keywords: topicsData.keywords,
        chapters: topicsData.chapters,
        units: topicsData.units,
        theorems: topicsData.theorems
      }
    );
  } catch (err) {
    console.error('Topic extraction failed, proceeding without metadata:', err?.response?.data || err?.message || err);
  }

  return { 
    topicsExtracted: topicsData.topics.length > 0 || topicsData.keywords.length > 0 
  };
};

/* ============================================================================
 * RAG RETRIEVAL FUNCTIONS - CURRENTLY DISABLED
 * 
 * These functions were used for chunk-based retrieval with embeddings.
 * Kept for potential future use.
 * ============================================================================ */

// const computeCosineSimilarity = (a, b) => {
//   if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || b.length === 0 || a.length !== b.length) return -1;
//   let dot = 0;
//   let na = 0;
//   let nb = 0;
//   for (let i = 0; i < a.length; i++) {
//     const va = a[i];
//     const vb = b[i];
//     dot += va * vb;
//     na += va * va;
//     nb += vb * vb;
//   }
//   if (na === 0 || nb === 0) return -1;
//   return dot / (Math.sqrt(na) * Math.sqrt(nb));
// };

// export const retrieveRelevantChunksForQuery = async ({
//   curriculumId,
//   queryText,
//   geminiApiKey,
//   topK = 6,
//   maxFetched = 2000
// }) => {
//   const all = await CurriculumChunk.find({ curriculumFile: curriculumId })
//     .select('content embedding chunkIndex')
//     .limit(maxFetched)
//     .lean();
//   if (!all || all.length === 0) return [];

//   let queryEmbedding = [];
//   const textsForFallback = [];
//   try {
//     const [vector] = await embedTextsWithGemini([queryText], geminiApiKey);
//     queryEmbedding = Array.isArray(vector) ? vector : [];
//   } catch (err) {
//     // No-op; will fallback to string similarity
//   }

//   let ranked;
//   if (queryEmbedding.length > 0 && Array.isArray(all[0].embedding) && all[0].embedding.length > 0) {
//     ranked = all
//       .map((c) => ({ ...c, score: computeCosineSimilarity(queryEmbedding, c.embedding || []) }))
//       .filter((c) => typeof c.score === 'number' && c.score >= 0)
//       .sort((a, b) => b.score - a.score)
//       .slice(0, topK);
//   } else {
//     // Fallback: string similarity
//     const contents = all.map(c => c.content);
//     const ratings = stringSimilarity.findBestMatch(queryText, contents).ratings;
//     const withScores = all.map((c, idx) => ({ ...c, score: ratings[idx]?.rating || 0 }));
//     ranked = withScores.sort((a, b) => b.score - a.score).slice(0, topK);
//   }

//   return ranked.map(({ content, chunkIndex, score }) => ({ content, chunkIndex, score }));
// };


