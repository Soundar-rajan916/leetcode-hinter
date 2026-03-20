/**
 * AI Service
 * Handles communication with the AI provider (Groq)
 */

import https from 'https';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'api.groq.com';
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

/**
 * Call the AI service to generate a hint
 * @param {string} prompt - The constructed prompt
 * @param {number} level - Hint level (for logging)
 * @returns {Promise<string>} Generated hint
 */
export async function callAI(prompt, level) {
  // Check if API key is configured
  if (!GROQ_API_KEY) {
    console.warn('[AIService] GROQ_API_KEY not set, using mock response');
    return getMockHint(level);
  }

  try {
    const response = await makeGroqRequest(prompt);
    return response.choices[0].message.content;
  } catch (error) {
    console.error('[AIService] API Error:', error.message);

    // If it's a rate limit or auth error, fall back to mock
    if (error.status === 429 || error.status === 401 || error.status === 503) {
      console.log('[AIService] Falling back to mock hint');
      return getMockHint(level);
    }

    throw error;
  }
}

/**
 * Make request to Groq API
 * @param {string} prompt - The prompt
 * @returns {Promise<Object>} API response
 */
function makeGroqRequest(prompt) {
  return new Promise((resolve, reject) => {
    const requestData = JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are a helpful coding mentor. Provide concise, thoughtful hints that guide students without giving away the solution.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    const options = {
      hostname: GROQ_API_URL,
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);

          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(response);
          } else {
            const error = new Error(response.error?.message || 'API request failed');
            error.status = res.statusCode;
            reject(error);
          }
        } catch (parseError) {
          reject(new Error('Failed to parse API response'));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(requestData);
    req.end();
  });
}

/**
 * Get a mock hint for testing without API
 * @param {number} level - Hint level
 * @returns {string} Mock hint
 */
function getMockHint(level) {
  const mockHints = {
    1: `Before diving into code, let's understand what this problem is really asking.

Look at the examples carefully - what patterns do you see? What changes between the input and output?

Try to explain the problem in your own words. What are the key requirements?`,

    2: `Consider what data structure might help you solve this more efficiently.

If you need fast lookups, what comes to mind? Think about the trade-offs between time and space complexity.

What algorithmic pattern does this problem remind you of?`,

    3: `Here's the key insight: you'll want to track state as you iterate through the data.

Think about what variables you need to maintain. Consider edge cases like empty input or single elements.

The logic should handle updating your result at each step. What conditions determine when to update?`
  };

  return mockHints[level] || mockHints[1];
}
