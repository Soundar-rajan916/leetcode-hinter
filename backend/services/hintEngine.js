/**
 * Hint Engine
 * Orchestrates the hint generation process
 */

import { buildPrompt } from './promptBuilder.js';
import { callAI } from './aiService.js';

/**
 * Generate a hint for the given problem
 * @param {Object} params - Hint parameters
 * @returns {Promise<string>} Generated hint
 */
export async function generateHint(params) {
  const { title, description, code, hintLevel, difficulty, language, codeAnalysis } = params;

  // Build the prompt
  const prompt = buildPrompt({
    title,
    description,
    code,
    hintLevel,
    difficulty,
    language,
    codeAnalysis
  });

  console.log(`[HintEngine] Built prompt for Level ${hintLevel} hint`);

  // Call AI service
  const hint = await callAI(prompt, hintLevel);

  // Post-process the hint
  return postProcessHint(hint, hintLevel);
}

/**
 * Post-process the generated hint
 * @param {string} hint - Raw hint from AI
 * @param {number} level - Hint level
 * @returns {string} Processed hint
 */
function postProcessHint(hint, level) {
  if (!hint || typeof hint !== 'string') {
    return getFallbackHint(level);
  }

  let processed = hint.trim();

  // Remove any code blocks if present (safety check)
  processed = processed.replace(/```[\s\S]*?```/g, '[Code removed - think about the approach first]');

  // Remove any "Solution:" or "Answer:" prefixes
  processed = processed.replace(/^(Solution|Answer|Code):\s*/i, '');

  // Ensure hint ends with a question or thought-provoking statement for levels 1-2
  if (level <= 2 && !processed.match(/\?$/)) {
    // Don't force a question mark, but ensure it doesn't end abruptly
    if (!processed.match(/[.!?]$/)) {
      processed += '.';
    }
  }

  return processed;
}

/**
 * Get a fallback hint if AI fails
 * @param {number} level - Hint level
 * @returns {string} Fallback hint
 */
function getFallbackHint(level) {
  const fallbacks = {
    1: "Take a moment to understand what the problem is asking. What are the inputs and expected outputs? Can you identify any patterns in the examples?",
    2: "Consider what data structures might help you solve this more efficiently. How are the elements related to each other?",
    3: "Think about the specific steps needed to implement your approach. What variables do you need to track? What are the edge cases?"
  };

  return fallbacks[level] || fallbacks[1];
}
