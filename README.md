# LeetCode Hint Assistant

An intelligent Chrome Extension that provides progressive, Socratic hints for LeetCode problems without giving away the full solution.

## 📁 Project Structure

```
leetcode-hint-assistant/
├── extension/          # Chrome Extension files
│   ├── manifest.json
│   ├── content/
│   │   ├── content.js      # Main content script
│   │   └── domUtils.js       # DOM extraction utilities
│   ├── ui/
│   │   ├── hintPanel.js      # Side panel component
│   │   ├── button.js         # Floating button component
│   │   └── styles.css        # Extension styles
│   ├── background/
│   │   └── background.js     # Service worker
│   └── icons/              # Extension icons (create these)
│       ├── icon16.png
│       ├── icon48.png
│       └── icon128.png
│
└── backend/              # Node.js Backend
    ├── server.js
    ├── package.json
    ├── .env.example
    ├── routes/
    │   └── hintRoutes.js
    ├── controllers/
    │   └── hintController.js
    ├── services/
    │   ├── hintEngine.js
    │   ├── promptBuilder.js
    │   └── aiService.js
    └── utils/
        └── codeAnalyzer.js
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Chrome browser
- Groq API key (optional - has mock fallback)

### Step 1: Start the Backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your Groq API key (optional)
# GROQ_API_KEY=your_key_here

# Start the server
npm start

# Or use nodemon for development
npm run dev
```

The backend will run on `http://localhost:3000`.

### Step 2: Load the Extension

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `extension` folder from this project
5. The extension should now appear in your extensions list

### Step 3: Use the Extension

1. Navigate to any LeetCode problem (e.g., `https://leetcode.com/problems/two-sum/`)
2. Wait for the page to fully load
3. Click the **💡 Hint** floating button (bottom right)
4. Click **Get Hint** to receive progressive hints
5. Use **Next Hint** to advance through levels 1-3
6. Click **Reset** to start over

## 🧠 Hint System

The extension provides a 3-level progressive hint system:

### Level 1: Conceptual
- High-level thinking guidance
- Questions to understand the problem
- Pattern recognition prompts
- **No algorithms or data structures mentioned**

### Level 2: Directional
- Suggests approach categories
- May mention data structures (e.g., "consider a hash map")
- Points toward algorithmic patterns
- **No implementation details**

### Level 3: Near Solution
- Explains key logic in words
- Describes variables to track
- Mentions edge cases
- **Still NO code provided**

## 🔧 Configuration

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `GROQ_API_KEY` | Groq API key | (mock mode) |
| `GROQ_MODEL` | Model to use | llama-3.3-70b-versatile |
| `NODE_ENV` | Environment | development |

### Without API Key

If you don't set `GROQ_API_KEY`, the backend will use mock hints that demonstrate the hint style. These are generic but follow the same 3-level structure.

## 🛠️ Development

### Backend Development

```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Extension Development

After making changes to extension files:

1. Go to `chrome://extensions/`
2. Click the **refresh icon** on the LeetCode Hint Assistant card
3. Reload the LeetCode page to see changes

### Testing the Backend

```bash
# Test health endpoint
curl http://localhost:3000/health

# Test hint endpoint
curl -X POST http://localhost:3000/hint \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Two Sum",
    "description": "Given an array of integers...",
    "code": "function twoSum(nums, target) { }",
    "hintLevel": 1
  }'
```

## 📝 API Documentation

### POST /hint

Generate a hint for a LeetCode problem.

**Request Body:**
```json
{
  "title": "Two Sum",
  "description": "Given an array of integers nums and an integer target...",
  "code": "function twoSum(nums, target) { // your code }",
  "hintLevel": 1,
  "difficulty": "Easy",
  "language": "JavaScript"
}
```

**Response:**
```json
{
  "hint": "What if you could look up the complement of each number in constant time?"
}
```

### GET /health

Check if the backend is running.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "leetcode-hint-assistant"
}
```

## 🔒 Security

- API keys are stored only in the backend `.env` file
- No sensitive data is exposed to the Chrome extension
- Rate limiting is enabled (100 requests per 15 minutes per IP)
- CORS is configured to allow extension requests

## 🐛 Troubleshooting

### Extension not showing on LeetCode

1. Check that you're on a problem page URL (`/problems/*`)
2. Open browser console (F12) and check for errors
3. Ensure the backend is running on port 3000
4. Try reloading the extension from `chrome://extensions/`

### Backend connection errors

1. Verify backend is running: `curl http://localhost:3000/health`
2. Check that `GROQ_API_KEY` is set if you want AI hints
3. Check firewall settings for port 3000

### Hints not loading

1. Check browser console for error messages
2. Verify the problem page has fully loaded
3. Try clicking the hint button again
4. Check backend logs for errors

## 📄 License

MIT License - feel free to modify and distribute.

## 🙏 Credits

- Built with Claude AI
- Uses Groq API for fast LLM inference
- Inspired by Socratic teaching methods
