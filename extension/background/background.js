/**
 * LeetCode Hint Assistant - Background Script
 * Handles communication with the backend API
 */

// Backend API URL
const BACKEND_URL = 'http://localhost:3000';

/**
 * Handle messages from content script
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_HINT') {
    handleGetHint(request.data)
      .then(response => sendResponse(response))
      .catch(error => {
        console.error('[Background] Error:', error);
        sendResponse({
          success: false,
          error: error.message
        });
      });
    return true; // Keep channel open for async response
  }
});

/**
 * Fetch hint from backend
 * @param {Object} data - Request data
 * @returns {Promise<Object>} Response
 */
async function handleGetHint(data) {
  const response = await fetch(`${BACKEND_URL}/hint`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }

  const result = await response.json();
  return {
    success: true,
    hint: result.hint
  };
}

/**
 * Check if backend is available
 */
async function checkBackendHealth() {
  try {
    const response = await fetch(`${BACKEND_URL}/health`, {
      method: 'GET',
      timeout: 5000
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}

// Log when extension is installed/updated
chrome.runtime.onInstalled.addListener((details) => {
  console.log('[LeetCode Hint Assistant] Extension installed:', details.reason);
});

// Log when service worker starts
console.log('[LeetCode Hint Assistant] Background service worker started');
