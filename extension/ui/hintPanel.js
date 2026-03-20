/**
 * Hint Panel UI Component
 * Manages the side panel for displaying hints
 */

export class HintPanel {
  constructor() {
    this.panel = null;
    this.messagesContainer = null;
    this.currentLevel = 0;
    this.isOpen = false;
    this.onNextHint = null;
    this.onReset = null;
  }

  /**
   * Create and inject the hint panel
   */
  create() {
    if (this.panel) return;

    // Create panel container
    this.panel = document.createElement('div');
    this.panel.className = 'lc-hint-panel';
    this.panel.id = 'lc-hint-panel';

    // Create header
    const header = document.createElement('div');
    header.className = 'lc-hint-panel-header';

    const title = document.createElement('h3');
    title.className = 'lc-hint-panel-title';
    title.textContent = '💡 Hint Assistant';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'lc-hint-close-btn';
    closeBtn.innerHTML = '×';
    closeBtn.title = 'Close panel';
    closeBtn.addEventListener('click', () => this.close());

    header.appendChild(title);
    header.appendChild(closeBtn);

    // Create content area
    const content = document.createElement('div');
    content.className = 'lc-hint-panel-content';

    // Level indicator
    this.levelIndicator = document.createElement('div');
    this.levelIndicator.className = 'lc-hint-level-indicator';
    this.updateLevelIndicator();

    // Messages container
    this.messagesContainer = document.createElement('div');
    this.messagesContainer.className = 'lc-hint-messages';

    // Welcome message
    this.showWelcomeMessage();

    content.appendChild(this.levelIndicator);
    content.appendChild(this.messagesContainer);

    // Create footer
    const footer = document.createElement('div');
    footer.className = 'lc-hint-panel-footer';

    this.nextBtn = document.createElement('button');
    this.nextBtn.className = 'lc-hint-btn lc-hint-btn-primary';
    this.nextBtn.textContent = 'Get Hint';
    this.nextBtn.addEventListener('click', () => this.handleNextHint());

    const resetBtn = document.createElement('button');
    resetBtn.className = 'lc-hint-btn lc-hint-btn-secondary';
    resetBtn.textContent = 'Reset';
    resetBtn.addEventListener('click', () => this.handleReset());

    footer.appendChild(this.nextBtn);
    footer.appendChild(resetBtn);

    // Assemble panel
    this.panel.appendChild(header);
    this.panel.appendChild(content);
    this.panel.appendChild(footer);

    // Inject into page
    document.body.appendChild(this.panel);
  }

  /**
   * Show welcome message
   */
  showWelcomeMessage() {
    const welcome = document.createElement('div');
    welcome.className = 'lc-hint-welcome';
    welcome.innerHTML = `
      <div class="lc-hint-welcome-icon">🎯</div>
      <div class="lc-hint-welcome-text">
        Welcome to LeetCode Hint Assistant!<br><br>
        Click "Get Hint" to receive progressive hints that guide you toward the solution without giving it away.
      </div>
    `;
    this.messagesContainer.appendChild(welcome);
  }

  /**
   * Update the level indicator dots
   */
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
      ? `Level ${this.currentLevel} of 3`
      : 'Ready to start';
    this.levelIndicator.appendChild(levelText);
  }

  /**
   * Handle next hint button click
   */
  handleNextHint() {
    if (this.currentLevel < 3 && this.onNextHint) {
      this.nextBtn.disabled = true;
      this.nextBtn.textContent = 'Loading...';
      this.onNextHint(this.currentLevel + 1);
    }
  }

  /**
   * Handle reset button click
   */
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

  /**
   * Open the panel
   */
  open() {
    if (!this.panel) {
      this.create();
    }
    this.panel.classList.add('open');
    this.isOpen = true;
  }

  /**
   * Close the panel
   */
  close() {
    if (this.panel) {
      this.panel.classList.remove('open');
      this.isOpen = false;
    }
  }

  /**
   * Toggle panel visibility
   */
  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Show loading state
   */
  showLoading() {
    // Clear welcome message if present
    const welcome = this.messagesContainer.querySelector('.lc-hint-welcome');
    if (welcome) {
      welcome.remove();
    }

    const loading = document.createElement('div');
    loading.className = 'lc-hint-loading';
    loading.id = 'lc-hint-loading';
    loading.innerHTML = `
      <div class="lc-hint-spinner"></div>
      <div class="lc-hint-loading-text">Analyzing your code...</div>
    `;
    this.messagesContainer.appendChild(loading);
    this.scrollToBottom();
  }

  /**
   * Hide loading state
   */
  hideLoading() {
    const loading = this.messagesContainer.querySelector('#lc-hint-loading');
    if (loading) {
      loading.remove();
    }
  }

  /**
   * Add a hint message to the panel
   * @param {string} hint - The hint text
   * @param {number} level - The hint level
   */
  addHintMessage(hint, level) {
    this.hideLoading();

    // Remove welcome message if present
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

    // Update button state
    if (this.currentLevel >= 3) {
      this.nextBtn.textContent = 'All Hints Shown';
      this.nextBtn.disabled = true;
    } else {
      this.nextBtn.textContent = 'Next Hint';
      this.nextBtn.disabled = false;
    }
  }

  /**
   * Show error message
   * @param {string} error - Error message
   */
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

  /**
   * Scroll to bottom of messages
   */
  scrollToBottom() {
    const content = this.panel.querySelector('.lc-hint-panel-content');
    if (content) {
      content.scrollTop = content.scrollHeight;
    }
  }

  /**
   * Set callback for next hint
   * @param {Function} callback
   */
  setOnNextHint(callback) {
    this.onNextHint = callback;
  }

  /**
   * Set callback for reset
   * @param {Function} callback
   */
  setOnReset(callback) {
    this.onReset = callback;
  }
}
