import { compressImage, COMPRESSION_PRESETS } from '../compression.js';
import { callVision } from '../services/ai.js';
import { getPackagingPrompt } from '../prompts/packaging.js';
import { parsePackagingResponse } from '../parsers/packaging.js';
import { requireFile, requireProvider } from '../middleware/validate.js';

const PACKAGING_TEMPERATURE = 0;
// Gemini's default thinking roughly triples the response time for this
// prompt (about 7 s vs 2.3 s) with the same result, so it is turned down here.
const PACKAGING_GEMINI_THINKING_LEVEL = 'low';

export const analyzePackaging = async (req, res, next) => {
  try {
    const file = requireFile(req.file, 'image');
    const provider = requireProvider(req.body.provider);

    const { buffer, mimeType } = await compressImage(file.buffer, COMPRESSION_PRESETS.packaging);

    const { content, usage } = await callVision({
      provider,
      imageBuffer: buffer,
      mimeType,
      prompt: getPackagingPrompt(),
      temperature: PACKAGING_TEMPERATURE,
      geminiThinkingLevel: PACKAGING_GEMINI_THINKING_LEVEL
    });

    const data = parsePackagingResponse(content);
    res.json({ data, usage });
  } catch (error) {
    next(error);
  }
};
