/**
 * Floating Button Component
 * Creates and manages the floating hint button
 */

export class FloatingButton {
  constructor() {
    this.button = null;
    this.onClick = null;
  }

  /**
   * Create and inject the floating button
   */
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

  /**
   * Remove the button
   */
  remove() {
    if (this.button) {
      this.button.remove();
      this.button = null;
    }
  }

  /**
   * Set click handler
   * @param {Function} callback
   */
  setOnClick(callback) {
    this.onClick = callback;
  }

  /**
   * Show the button
   */
  show() {
    if (this.button) {
      this.button.style.display = 'flex';
    }
  }

  /**
   * Hide the button
   */
  hide() {
    if (this.button) {
      this.button.style.display = 'none';
    }
  }
}
