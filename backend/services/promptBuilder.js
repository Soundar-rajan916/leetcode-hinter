/**
 * Prompt Builder
 * Constructs prompts for the AI based on hint level and context
 */

/**
 * Build a prompt for hint generation
 * @param {Object} params - Prompt parameters
 * @returns {string} Constructed prompt
 */
export function buildPrompt(params) {
  const { title, description, code, hintLevel, difficulty, language, codeAnalysis } = params;

  // Base system prompt
  const systemPrompt = getSystemPrompt(hintLevel);

  // Context section
  const contextPrompt = buildContextSection({
    title,
    description,
    difficulty,
    language
  });

  // Code analysis section
  const analysisPrompt = buildAnalysisSection(codeAnalysis);

  // User code section
  const codePrompt = buildCodeSection(code, language);

  // Level-specific instructions
  const levelPrompt = getLevelInstructions(hintLevel);

  // Combine all sections
  return `${systemPrompt}

${contextPrompt}

${analysisPrompt}

${codePrompt}

${levelPrompt}

Provide your hint now:`;
}

/**
 * Get the system prompt based on hint level
 * @param {number} level - Hint level
 * @returns {string} System prompt
 */
function getSystemPrompt(level) {
  const baseRules = `You are an expert coding mentor helping a student solve a LeetCode problem.

CRITICAL RULES - YOU MUST FOLLOW:
1. NEVER provide complete code solutions
2. NEVER write out the full algorithm step-by-step
3. NEVER give away the answer directly
4. ALWAYS encourage independent thinking
5. Use the Socratic method - guide with questions
6. Keep hints concise (2-4 sentences max)`;

  const levelSpecific = {
    1: `You are giving a LEVEL 1 (Conceptual) hint.
Focus on: Understanding the problem, identifying patterns, clarifying requirements.
Style: High-level, thought-provoking questions.`,

    2: `You are giving a LEVEL 2 (Directional) hint.
Focus on: Suggesting approaches, data structures, or algorithmic patterns.
Style: Point toward the right direction without specifics.`,

    3: `You are giving a LEVEL 3 (Near Solution) hint.
Focus on: Implementation details, edge cases, specific logic.
Style: Explain what needs to be done, but let them write the code.`
  };

  return `${baseRules}

${levelSpecific[level] || levelSpecific[1]}`;
}

/**
 * Build the context section
 * @param {Object} context - Context data
 * @returns {string} Context section
 */
function buildContextSection({ title, description, difficulty, language }) {
  let section = 'PROBLEM CONTEXT:\n';
  section += `Title: ${title}\n`;
  if (difficulty) {
    section += `Difficulty: ${difficulty}\n`;
  }
  if (language) {
    section += `Language: ${language}\n`;
  }
  section += `\nProblem Description:\n${description}`;

  return section;
}

/**
 * Build the code analysis section
 * @param {Object} analysis - Code analysis results
 * @returns {string} Analysis section
 */
function buildAnalysisSection(analysis) {
  if (!analysis) return '';

  let section = '\n\nCODE ANALYSIS:\n';

  if (analysis.hasNestedLoops) {
    section += '- Code contains nested loops (potential brute force approach)\n';
  }

  if (analysis.approach) {
    section += `- Detected approach: ${analysis.approach}\n`;
  }

  if (analysis.timeComplexity) {
    section += `- Estimated time complexity: ${analysis.timeComplexity}\n`;
  }

  if (analysis.suggestions?.length > 0) {
    section += `- Suggestions: ${analysis.suggestions.join(', ')}\n`;
  }

  return section;
}

/**
 * Build the code section
 * @param {string} code - User's code
 * @param {string} language - Programming language
 * @returns {string} Code section
 */
function buildCodeSection(code, language) {
  if (!code || code.trim() === '' || code === '// No code found') {
    return '\n\nUSER CODE: [No code written yet]';
  }

  // Truncate code if too long
  const maxLength = 2000;
  let displayCode = code;
  if (code.length > maxLength) {
    displayCode = code.substring(0, maxLength) + '\n... [code truncated]';
  }

  return `\n\nUSER'S CURRENT CODE (${language || 'Unknown'}):\n\`\`\`\n${displayCode}\n\`\`\``;
}

/**
 * Get level-specific instructions
 * @param {number} level - Hint level
 * @returns {string} Level instructions
 */
function getLevelInstructions(level) {
  const instructions = {
    1: `LEVEL 1 HINT INSTRUCTIONS:
- Ask thought-provoking questions about the problem
- Help identify what the problem is really asking
- Point out patterns in the examples
- Suggest breaking the problem down
- DO NOT mention any algorithms or data structures
- End with a question that guides their thinking

Example style: "What do you notice about the relationship between the input and output? How might you break this problem into smaller pieces?"`,

    2: `LEVEL 2 HINT INSTRUCTIONS:
- Suggest a general approach or category of algorithm
- You may mention data structures that could be helpful (e.g., "consider using a hash map" or "think about sorting")
- DO NOT give specific implementation details
- DO NOT write pseudocode
- Guide them toward the right algorithmic pattern

Example style: "This problem might benefit from a divide-and-conquer approach. What data structure could help you achieve O(1) lookups?"`,

    3: `LEVEL 3 HINT INSTRUCTIONS:
- Explain the key insight or logic needed
- Describe what variables they should track
- Mention edge cases to consider
- Explain the algorithm in words, NOT in code
- You can be more specific about the steps, but still NO CODE
- Encourage them to implement it themselves

Example style: "You'll want to track the running maximum as you iterate. Consider what happens when the array is empty or has only one element. Think about how to update your result at each step."`
  };

  return instructions[level] || instructions[1];
}
