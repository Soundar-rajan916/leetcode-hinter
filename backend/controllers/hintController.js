/**
 * Hint Controller
 * Handles the business logic for hint generation
 */

import { generateHint } from '../services/hintEngine.js';
import { analyzeCode } from '../utils/codeAnalyzer.js';

/**
 * Validate hint request
 * @param {Object} data - Request data
 * @returns {Object|null} Validation error or null
 */
function validateRequest(data) {
  const errors = [];

  if (!data.title || typeof data.title !== 'string') {
    errors.push('title is required and must be a string');
  }

  if (!data.description || typeof data.description !== 'string') {
    errors.push('description is required and must be a string');
  }

  if (!data.code || typeof data.code !== 'string') {
    errors.push('code is required and must be a string');
  }

  if (!data.hintLevel || ![1, 2, 3].includes(Number(data.hintLevel))) {
    errors.push('hintLevel must be 1, 2, or 3');
  }

  return errors.length > 0 ? { errors } : null;
}

/**
 * Get hint endpoint handler
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
export async function getHint(req, res) {
  try {
    // Validate request
    const validationError = validateRequest(req.body);
    if (validationError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validationError.errors
      });
    }

    const { title, description, code, hintLevel, difficulty, language } = req.body;

    console.log(`[HintController] Generating Level ${hintLevel} hint for: ${title}`);

    // Analyze the user's code
    const codeAnalysis = analyzeCode(code, language);
    console.log(`[HintController] Code analysis:`, codeAnalysis);

    // Generate hint
    const hint = await generateHint({
      title,
      description,
      code,
      hintLevel: Number(hintLevel),
      difficulty,
      language,
      codeAnalysis
    });

    // Return the hint
    res.json({ hint });

  } catch (error) {
    console.error('[HintController] Error:', error);

    // Handle specific error types
    if (error.message.includes('API key')) {
      return res.status(500).json({
        error: 'Server configuration error. Please contact support.'
      });
    }

    if (error.message.includes('rate limit') || error.message.includes('quota')) {
      return res.status(429).json({
        error: 'Service temporarily unavailable. Please try again in a few minutes.'
      });
    }

    res.status(500).json({
      error: 'Failed to generate hint. Please try again.'
    });
  }
}
