/**
 * DOM Utilities for LeetCode Hint Assistant
 * Handles extraction of problem data and code from LeetCode's DOM
 */

/**
 * Extract problem title from the page
 * @returns {string} Problem title
 */
export function extractProblemTitle() {
  // Try multiple selectors for different LeetCode layouts
  const selectors = [
    '[data-cy="question-title"]',
    '.text-title-large',
    'h1',
    '[class*="title"]',
    '.mr-2.text-lg.font-medium'
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && element.textContent.trim()) {
      return element.textContent.trim().replace(/\s+/g, ' ');
    }
  }

  // Fallback: extract from URL
  const match = window.location.pathname.match(/\/problems\/([^/]+)/);
  if (match) {
    return match[1].split('-').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  return 'Unknown Problem';
}

/**
 * Extract problem description from the page
 * @returns {string} Problem description
 */
export function extractProblemDescription() {
  const selectors = [
    '[data-cy="question-description"]',
    '.content__u3I1',
    '[class*="description"]',
    '[class*="problem-statement"]',
    '.elfjS',
    '.xFUxO'
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && element.textContent.trim()) {
      return cleanDescription(element.textContent);
    }
  }

  // Try to find description in the left panel
  const leftPanel = document.querySelector('.flexlayout__layout');
  if (leftPanel) {
    const descElements = leftPanel.querySelectorAll('p, div');
    let description = '';
    for (const el of descElements) {
      if (el.textContent.length > 50) {
        description += el.textContent + '\n';
      }
    }
    if (description) {
      return cleanDescription(description);
    }
  }

  return 'Description not available';
}

/**
 * Clean up the description text
 * @param {string} text - Raw description text
 * @returns {string} Cleaned description
 */
function cleanDescription(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/Example \d+:/g, '\n\nExample:')
    .replace(/Constraints:/g, '\n\nConstraints:')
    .replace(/Follow-up:/g, '\n\nFollow-up:')
    .trim();
}

/**
 * Extract code from Monaco editor
 * @returns {string} User's current code
 */
export function extractCodeFromEditor() {
  // Try to find Monaco editor instance
  const monacoEditor = findMonacoEditor();
  if (monacoEditor) {
    return monacoEditor.getValue();
  }

  // Fallback: try to get from textarea or code elements
  const codeElements = document.querySelectorAll(
    '.monaco-editor .view-lines, .CodeMirror-code, pre, code'
  );

  let code = '';
  for (const el of codeElements) {
    code += el.textContent + '\n';
  }

  return code.trim() || '// No code found';
}

/**
 * Find Monaco editor instance
 * @returns {Object|null} Monaco editor instance
 */
function findMonacoEditor() {
  // Monaco editor is often accessible via window.monaco or through React props
  const editors = document.querySelectorAll('.monaco-editor');

  for (const editor of editors) {
    // Try to access the editor through various methods
    if (editor.__monaco_editor) {
      return editor.__monaco_editor;
    }

    // Try to find editor in React fiber
    const reactKey = Object.keys(editor).find(key =>
      key.startsWith('__reactFiber') || key.startsWith('__reactInternalInstance')
    );

    if (reactKey) {
      const fiber = editor[reactKey];
      if (fiber && fiber.return && fiber.return.stateNode) {
        const stateNode = fiber.return.stateNode;
        if (stateNode.editor) {
          return stateNode.editor;
        }
      }
    }
  }

  // Try global monaco
  if (window.monaco && window.monaco.editor) {
    const models = window.monaco.editor.getModels();
    if (models.length > 0) {
      return models[0];
    }
  }

  return null;
}

/**
 * Wait for an element to appear in the DOM
 * @param {string} selector - CSS selector
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<Element>} The found element
 */
export function waitForElement(selector, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const element = document.querySelector(selector);
    if (element) {
      resolve(element);
      return;
    }

    const observer = new MutationObserver(() => {
      const element = document.querySelector(selector);
      if (element) {
        observer.disconnect();
        resolve(element);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Element ${selector} not found within ${timeout}ms`));
    }, timeout);
  });
}

/**
 * Check if we're on a problem page
 * @returns {boolean}
 */
export function isProblemPage() {
  return window.location.pathname.includes('/problems/') &&
    !window.location.pathname.includes('/problems/?');
}

/**
 * Get problem difficulty
 * @returns {string} Problem difficulty
 */
export function getProblemDifficulty() {
  const difficultySelectors = [
    '[data-cy="difficulty"]',
    '.text-difficulty',
    '[class*="difficulty"]'
  ];

  for (const selector of difficultySelectors) {
    const element = document.querySelector(selector);
    if (element) {
      const text = element.textContent.trim().toLowerCase();
      if (text.includes('easy')) return 'Easy';
      if (text.includes('medium')) return 'Medium';
      if (text.includes('hard')) return 'Hard';
    }
  }

  return 'Unknown';
}

/**
 * Get programming language
 * @returns {string} Current programming language
 */
export function getProgrammingLanguage() {
  const langSelectors = [
    '[data-cy="lang-select"]',
    '.ant-select-selection-item',
    '[class*="language-select"]'
  ];

  for (const selector of langSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      return element.textContent.trim();
    }
  }

  return 'Unknown';
}
