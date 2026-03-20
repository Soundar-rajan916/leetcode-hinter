/**
 * Code Analyzer
 * Analyzes user code to provide context for hint generation
 */

/**
 * Analyze code and return metadata
 * @param {string} code - User's code
 * @param {string} language - Programming language
 * @returns {Object} Analysis results
 */
export function analyzeCode(code, language) {
  if (!code || code.trim() === '' || code === '// No code found') {
    return {
      hasCode: false,
      approach: null,
      hasNestedLoops: false,
      timeComplexity: null,
      suggestions: ['Start by understanding the problem requirements']
    };
  }

  const analysis = {
    hasCode: true,
    hasNestedLoops: detectNestedLoops(code),
    approach: detectApproach(code, language),
    timeComplexity: estimateTimeComplexity(code),
    suggestions: generateSuggestions(code)
  };

  return analysis;
}

/**
 * Detect nested loops in code
 * @param {string} code - Code to analyze
 * @returns {boolean} True if nested loops detected
 */
function detectNestedLoops(code) {
  // Remove comments and strings for cleaner analysis
  const cleanCode = code
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/"[^"]*"/g, '""')
    .replace(/'[^']*'/g, "''");

  // Look for nested loop patterns
  const loopPatterns = [
    /for\s*\([^)]*\)\s*\{[^}]*for\s*\(/,
    /for\s*\([^)]*\)\s*\{[^}]*while\s*\(/,
    /while\s*\([^)]*\)\s*\{[^}]*for\s*\(/,
    /while\s*\([^)]*\)\s*\{[^}]*while\s*\(/,
    /for\s+.*\n.*for\s+/,
    /while\s+.*\n.*for\s+/
  ];

  return loopPatterns.some(pattern => pattern.test(cleanCode));
}

/**
 * Detect the approach being used
 * @param {string} code - Code to analyze
 * @param {string} language - Programming language
 * @returns {string|null} Detected approach
 */
function detectApproach(code, language) {
  const lowerCode = code.toLowerCase();

  // Check for recursion
  if (new RegExp(`\\bfunction\\s+\\w+\\s*\\([^)]*\\)[^{]*{[^}]*\\b\\w+\\s*\\(`, 'i').test(code)) {
    const funcName = code.match(/function\s+(\w+)/)?.[1];
    if (funcName && code.includes(funcName + '(')) {
      return 'Recursive';
    }
  }

  // Check for specific patterns
  if (lowerCode.includes('dp[') || lowerCode.includes('dp.') ||
      lowerCode.includes('memo') || lowerCode.includes('cache')) {
    return 'Dynamic Programming';
  }

  if (lowerCode.includes('map') || lowerCode.includes('set') ||
      lowerCode.includes('hash') || lowerCode.includes('dict')) {
    return 'Hash-based';
  }

  if (lowerCode.includes('sort')) {
    return 'Sorting-based';
  }

  if (lowerCode.includes('stack') || lowerCode.includes('push') && lowerCode.includes('pop')) {
    return 'Stack-based';
  }

  if (lowerCode.includes('queue') || lowerCode.includes('enqueue') || lowerCode.includes('dequeue')) {
    return 'Queue-based';
  }

  if (lowerCode.includes('left') && lowerCode.includes('right') &&
      lowerCode.includes('mid') || lowerCode.includes('binary')) {
    return 'Binary Search';
  }

  if (lowerCode.includes('dfs') || lowerCode.includes('bfs') ||
      lowerCode.includes('graph') || lowerCode.includes('node')) {
    return 'Graph Traversal';
  }

  if (lowerCode.includes('heap') || lowerCode.includes('priority')) {
    return 'Heap-based';
  }

  // Check for brute force indicators
  if (detectNestedLoops(code)) {
    return 'Brute Force (nested loops detected)';
  }

  return 'Iterative';
}

/**
 * Estimate time complexity
 * @param {string} code - Code to analyze
 * @returns {string|null} Estimated complexity
 */
function estimateTimeComplexity(code) {
  const hasNestedLoops = detectNestedLoops(code);

  if (hasNestedLoops) {
    return 'O(n²) or worse - may need optimization';
  }

  // Check for single loops
  const singleLoopPattern = /\b(for|while)\s*\(/;
  if (singleLoopPattern.test(code)) {
    return 'O(n) - linear scan';
  }

  // Check for binary search pattern
  if (code.includes('mid') && code.includes('/ 2')) {
    return 'O(log n) - logarithmic';
  }

  return 'O(1) or O(n) - depends on implementation';
}

/**
 * Generate suggestions based on code analysis
 * @param {string} code - Code to analyze
 * @returns {string[]} Array of suggestions
 */
function generateSuggestions(code) {
  const suggestions = [];
  const lowerCode = code.toLowerCase();

  // Check for common issues
  if (detectNestedLoops(code)) {
    suggestions.push('Consider optimizing nested loops');
  }

  if (!lowerCode.includes('return')) {
    suggestions.push('Make sure to return a result');
  }

  if (!lowerCode.includes('null') && !lowerCode.includes('undefined') &&
      !lowerCode.includes('none') && !lowerCode.includes('if')) {
    suggestions.push('Consider edge cases');
  }

  if (code.length < 50) {
    suggestions.push('Code appears incomplete');
  }

  return suggestions.length > 0 ? suggestions : ['Code structure looks reasonable'];
}
