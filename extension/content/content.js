/**
 * LeetCode Hint Assistant - Content Script
 * Main entry point for the extension on LeetCode problem pages
 */

// ============================================
// UI Components (Embedded)
// ============================================

class FloatingButton {
  constructor() {
    this.button = null;
    this.onClick = null;
  }

  create() {
    if (this.button) return;

    this.button = document.createElement('button');
    this.button.className = 'lc-hint-floating-btn';
    this.button.innerHTML = '💡';
    this.button.title = 'Get a hint';
    this.button.id = 'lc-hint-floating-btn';

    this.button.addEventListener('click', () => {
      if (this.onClick) {
        this.onClick();
      }
    });

    document.body.appendChild(this.button);
  }

  remove() {
    if (this.button) {
      this.button.remove();
      this.button = null;
    }
  }

  hide() {
    if (this.button) {
      this.button.style.display = 'none';
    }
  }

  show() {
    if (this.button) {
      this.button.style.display = 'flex';
    }
  }

  setOnClick(callback) {
    this.onClick = callback;
  }
}

class HintPanel {
  constructor() {
    this.panel = null;
    this.messagesContainer = null;
    this.currentLevel = 0;
    this.isOpen = false;
    this.onNextHint = null;
    this.onReset = null;
    this.onClose = null;
  }

  create() {
    if (this.panel) return;

    this.panel = document.createElement('div');
    this.panel.className = 'lc-hint-panel';
    this.panel.id = 'lc-hint-panel';

    const header = document.createElement('div');
    header.className = 'lc-hint-panel-header';

    const title = document.createElement('h3');
    title.className = 'lc-hint-panel-title';
    title.textContent = 'HINT BOT';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'lc-hint-close-btn';
    closeBtn.innerHTML = '×';
    closeBtn.title = 'Close panel';
    closeBtn.addEventListener('click', () => this.close());

    header.appendChild(title);
    header.appendChild(closeBtn);

    const content = document.createElement('div');
    content.className = 'lc-hint-panel-content';

    this.levelIndicator = document.createElement('div');
    this.levelIndicator.className = 'lc-hint-level-indicator';
    this.updateLevelIndicator();

    this.messagesContainer = document.createElement('div');
    this.messagesContainer.className = 'lc-hint-messages';

    this.showWelcomeMessage();

    content.appendChild(this.levelIndicator);
    content.appendChild(this.messagesContainer);

    const footer = document.createElement('div');
    footer.className = 'lc-hint-panel-footer';

    this.nextBtn = document.createElement('button');
    this.nextBtn.className = 'lc-hint-btn lc-hint-btn-primary';
    this.nextBtn.textContent = 'GET HINT';
    this.nextBtn.addEventListener('click', () => this.handleNextHint());

    const resetBtn = document.createElement('button');
    resetBtn.className = 'lc-hint-btn lc-hint-btn-secondary';
    resetBtn.textContent = 'RESET';
    resetBtn.addEventListener('click', () => this.handleReset());

    footer.appendChild(this.nextBtn);
    footer.appendChild(resetBtn);

    this.panel.appendChild(header);
    this.panel.appendChild(content);
    this.panel.appendChild(footer);

    document.body.appendChild(this.panel);
  }

  showWelcomeMessage() {
    const welcome = document.createElement('div');
    welcome.className = 'lc-hint-welcome';
    welcome.innerHTML = `
      <div class="lc-hint-welcome-icon">💡</div>
      <div class="lc-hint-welcome-text">
        <strong style="font-family: var(--font-display); font-size: 16px; text-transform: uppercase; letter-spacing: 2px;">WELCOME</strong><br><br>
        Click "GET HINT" to receive progressive hints.<br>
        No spoilers. Just guidance.
      </div>
    `;
    this.messagesContainer.appendChild(welcome);
  }

  updateLevelIndicator() {
    this.levelIndicator.innerHTML = '';

    for (let i = 1; i <= 3; i++) {
      const dot = document.createElement('div');
      dot.className = 'lc-hint-level-dot';
      if (i <= this.currentLevel) {
        dot.classList.add('active');
      }
      this.levelIndicator.appendChild(dot);
    }

    const levelText = document.createElement('span');
    levelText.className = 'lc-hint-level-text';
    levelText.textContent = this.currentLevel > 0
      ? `LEVEL ${this.currentLevel} / 3`
      : 'READY TO START';
    this.levelIndicator.appendChild(levelText);
  }

  handleNextHint() {
    if (this.currentLevel < 3 && this.onNextHint) {
      this.nextBtn.disabled = true;
      this.nextBtn.textContent = 'Loading...';
      this.onNextHint(this.currentLevel + 1);
    }
  }

  handleReset() {
    this.currentLevel = 0;
    this.messagesContainer.innerHTML = '';
    this.showWelcomeMessage();
    this.updateLevelIndicator();
    this.nextBtn.textContent = 'Get Hint';
    this.nextBtn.disabled = false;
    if (this.onReset) {
      this.onReset();
    }
  }

  open() {
    if (!this.panel) {
      this.create();
    }
    this.panel.classList.add('open');
    this.isOpen = true;
  }

  close() {
    if (this.panel) {
      this.panel.classList.remove('open');
      this.isOpen = false;
      if (this.onClose) {
        this.onClose();
      }
    }
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  showLoading() {
    const welcome = this.messagesContainer.querySelector('.lc-hint-welcome');
    if (welcome) {
      welcome.remove();
    }

    const loading = document.createElement('div');
    loading.className = 'lc-hint-loading';
    loading.id = 'lc-hint-loading';
    loading.innerHTML = `
      <div class="lc-hint-spinner"></div>
      <div class="lc-hint-loading-text">ANALYZING...</div>
    `;
    this.messagesContainer.appendChild(loading);
    this.scrollToBottom();
  }

  hideLoading() {
    const loading = this.messagesContainer.querySelector('#lc-hint-loading');
    if (loading) {
      loading.remove();
    }
  }

  addHintMessage(hint, level) {
    this.hideLoading();

    const welcome = this.messagesContainer.querySelector('.lc-hint-welcome');
    if (welcome) {
      welcome.remove();
    }

    this.currentLevel = level;
    this.updateLevelIndicator();

    const message = document.createElement('div');
    message.className = 'lc-hint-message assistant';

    const badge = document.createElement('span');
    badge.className = `lc-hint-badge level-${level}`;
    badge.textContent = `Level ${level}`;

    const header = document.createElement('div');
    header.className = 'lc-hint-message-header';
    header.textContent = 'Hint Assistant';

    const body = document.createElement('div');
    body.className = 'lc-hint-message-body';
    body.textContent = hint;

    message.appendChild(badge);
    message.appendChild(header);
    message.appendChild(body);

    this.messagesContainer.appendChild(message);
    this.scrollToBottom();

    if (this.currentLevel >= 3) {
      this.nextBtn.textContent = 'ALL HINTS SHOWN';
      this.nextBtn.disabled = true;
    } else {
      this.nextBtn.textContent = 'NEXT HINT';
      this.nextBtn.disabled = false;
    }
  }

  showError(error) {
    this.hideLoading();

    const errorDiv = document.createElement('div');
    errorDiv.className = 'lc-hint-error';
    errorDiv.textContent = `Error: ${error}. Please try again.`;

    this.messagesContainer.appendChild(errorDiv);
    this.scrollToBottom();

    this.nextBtn.disabled = false;
    this.nextBtn.textContent = this.currentLevel > 0 ? 'Next Hint' : 'Get Hint';
  }

  scrollToBottom() {
    const content = this.panel.querySelector('.lc-hint-panel-content');
    if (content) {
      content.scrollTop = content.scrollHeight;
    }
  }

  setOnNextHint(callback) {
    this.onNextHint = callback;
  }

  setOnReset(callback) {
    this.onReset = callback;
  }

  setOnClose(callback) {
    this.onClose = callback;
  }
}

// ============================================
// DOM Utilities (Embedded)
// ============================================

function extractProblemTitle() {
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

  const match = window.location.pathname.match(/\/problems\/([^/]+)/);
  if (match) {
    return match[1].split('-').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  return 'Unknown Problem';
}

function extractProblemDescription() {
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

function cleanDescription(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/Example \d+:/g, '\n\nExample:')
    .replace(/Constraints:/g, '\n\nConstraints:')
    .replace(/Follow-up:/g, '\n\nFollow-up:')
    .trim();
}

function extractCodeFromEditor() {
  const monacoEditor = findMonacoEditor();
  if (monacoEditor) {
    return monacoEditor.getValue();
  }

  const codeElements = document.querySelectorAll(
    '.monaco-editor .view-lines, .CodeMirror-code, pre, code'
  );

  let code = '';
  for (const el of codeElements) {
    code += el.textContent + '\n';
  }

  return code.trim() || '// No code found';
}

function findMonacoEditor() {
  const editors = document.querySelectorAll('.monaco-editor');

  for (const editor of editors) {
    if (editor.__monaco_editor) {
      return editor.__monaco_editor;
    }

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

  if (window.monaco && window.monaco.editor) {
    const models = window.monaco.editor.getModels();
    if (models.length > 0) {
      return models[0];
    }
  }

  return null;
}

function isProblemPage() {
  return window.location.pathname.includes('/problems/') &&
    !window.location.pathname.includes('/problems/?');
}

function getProblemDifficulty() {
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

function getProgrammingLanguage() {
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

// ============================================
// Main Application
// ============================================

class LeetCodeHintAssistant {
  constructor() {
    this.floatingButton = new FloatingButton();
    this.hintPanel = new HintPanel();
    this.currentProblem = null;
    this.hintsCache = new Map();
    this.init();
  }

  init() {
    if (!isProblemPage()) {
      console.log('[LeetCode Hint Assistant] Not on a problem page, skipping initialization');
      return;
    }

    console.log('[LeetCode Hint Assistant] Initializing...');

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }

    this.observeUrlChanges();
  }

  setup() {
    setTimeout(() => {
      this.injectUI();
      this.cacheProblemInfo();
    }, 2000);
  }

  injectUI() {
    this.floatingButton.create();
    this.floatingButton.setOnClick(() => {
      this.hintPanel.toggle();
      this.floatingButton.hide();
    });

    this.hintPanel.setOnNextHint((level) => this.requestHint(level));
    this.hintPanel.setOnReset(() => this.clearCache());
    this.hintPanel.setOnClose(() => this.floatingButton.show());

    console.log('[LeetCode Hint Assistant] UI injected successfully');
  }

  cacheProblemInfo() {
    this.currentProblem = {
      title: extractProblemTitle(),
      description: extractProblemDescription(),
      difficulty: getProblemDifficulty(),
      language: getProgrammingLanguage(),
      url: window.location.href
    };

    console.log('[LeetCode Hint Assistant] Problem cached:', this.currentProblem.title);
  }

  async requestHint(level) {
    this.hintPanel.showLoading();

    const code = extractCodeFromEditor();

    const requestData = {
      title: this.currentProblem?.title || extractProblemTitle(),
      description: this.currentProblem?.description || extractProblemDescription(),
      code: code,
      hintLevel: level,
      difficulty: this.currentProblem?.difficulty,
      language: this.currentProblem?.language
    };

    const cacheKey = this.getCacheKey(requestData);
    if (this.hintsCache.has(cacheKey)) {
      console.log('[LeetCode Hint Assistant] Using cached hint');
      this.hintPanel.addHintMessage(this.hintsCache.get(cacheKey), level);
      return;
    }

    try {
      const response = await this.sendToBackground(requestData);

      if (response.success) {
        this.hintsCache.set(cacheKey, response.hint);
        this.hintPanel.addHintMessage(response.hint, level);
      } else {
        this.hintPanel.showError(response.error || 'Failed to get hint');
      }
    } catch (error) {
      console.error('[LeetCode Hint Assistant] Error:', error);
      const errorMsg = error.message || 'Network error. Is the backend running?';
      if (errorMsg.includes('Extension was updated')) {
        this.hintPanel.showError('Extension updated. Please reload this page (F5).');
      } else {
        this.hintPanel.showError(errorMsg);
      }
    }
  }

  sendToBackground(data) {
    return new Promise((resolve, reject) => {
      // Check if extension context is still valid
      if (!chrome.runtime || !chrome.runtime.sendMessage) {
        reject(new Error('Extension was updated. Please reload the page.'));
        return;
      }

      chrome.runtime.sendMessage(
        { type: 'GET_HINT', data },
        (response) => {
          if (chrome.runtime.lastError) {
            const errorMsg = chrome.runtime.lastError.message;
            if (errorMsg.includes('Could not establish connection')) {
              reject(new Error('Extension was updated. Please reload the page.'));
            } else {
              reject(new Error(errorMsg));
            }
          } else {
            resolve(response);
          }
        }
      );
    });
  }

  getCacheKey(data) {
    return `${data.title}-${data.hintLevel}`;
  }

  clearCache() {
    this.hintsCache.clear();
    console.log('[LeetCode Hint Assistant] Cache cleared');
  }

  observeUrlChanges() {
    let lastUrl = location.href;

    new MutationObserver(() => {
      const url = location.href;
      if (url !== lastUrl) {
        lastUrl = url;
        this.handleUrlChange();
      }
    }).observe(document, { subtree: true, childList: true });
  }

  handleUrlChange() {
    this.floatingButton.remove();
    this.hintPanel.close();

    if (isProblemPage()) {
      setTimeout(() => this.setup(), 1500);
    }
  }
}

// Initialize the extension
const assistant = new LeetCodeHintAssistant();
