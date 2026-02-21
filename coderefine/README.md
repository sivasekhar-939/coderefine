# CodeRefine — AI-Powered Code Review & Optimization Engine

> Generative AI-powered platform that detects bugs, security vulnerabilities, and performance issues in your code — then delivers a refactored version with plain-English explanations.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11, FastAPI, Uvicorn |
| AI Engine | OpenRouter API (DeepSeek Coder / any LLM) |
| Code Ingestion | GitHub REST API |
| Frontend | React 18, Vite, TailwindCSS |
| Code Editor | Monaco Editor (@monaco-editor/react) |
| HTTP | Axios (frontend), HTTPX (backend) |

---

## Project Structure

```
coderefine/
├── backend/
│   ├── main.py                  # FastAPI entry point
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/
│   │   └── schemas.py           # Pydantic request/response models
│   ├── routers/
│   │   ├── analyze.py           # POST /analyze, /analyze/file, /analyze/languages
│   │   └── github.py            # POST /github/ingest, GET /github/fetch
│   └── services/
│       ├── llm_service.py       # OpenRouter API + prompt engineering
│       └── github_service.py    # GitHub REST API wrapper
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── api/
│       │   └── apiClient.js     # Axios instance + API calls
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── ScoreBadge.jsx
│       │   ├── IssueCard.jsx
│       │   ├── ReviewPanel.jsx
│       │   ├── GitHubImporter.jsx
│       │   ├── LanguageSelector.jsx
│       │   └── LoadingOverlay.jsx
│       └── pages/
│           ├── HomePage.jsx
│           └── ReviewPage.jsx
│
└── README.md
```

---

## Quick Start

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/coderefine.git
cd coderefine
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your OpenRouter API key
```

**Edit `backend/.env`:**
```
OPENROUTER_API_KEY=sk-or-v1-your-key-here
GITHUB_TOKEN=ghp_your_token_here   # optional
OPENROUTER_MODEL=deepseek/deepseek-coder
FRONTEND_URL=http://localhost:5173
```

```bash
# Start the backend
uvicorn main:app --reload --port 8000
# API docs at: http://localhost:8000/docs
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# VITE_API_URL=http://localhost:8000

# Start the frontend
npm run dev
# App at: http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check + config status |
| POST | `/analyze` | Analyze code (paste or GitHub URL) |
| POST | `/analyze/file` | Analyze uploaded file |
| GET | `/analyze/languages` | List supported languages |
| POST | `/github/ingest` | List files in a GitHub repo |
| GET | `/github/fetch?url=` | Fetch raw file from GitHub |

### Example Request

```bash
curl -X POST http://localhost:8000/analyze \
  -H "Content-Type: application/json" \
  -d '{"code": "def div(a, b): return a/b", "language": "python"}'
```

---

## Recommended OpenRouter Models

| Model | Best For | Speed |
|-------|----------|-------|
| `deepseek/deepseek-coder` | Code review (default) | Fast |
| `anthropic/claude-3.5-sonnet` | Deep analysis | Medium |
| `openai/gpt-4o` | General purpose | Medium |
| `mistralai/codestral-latest` | Code generation | Fast |

Change the model in your `.env`:
```
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet
```

---

## Deployment

### Backend (Render)
1. Push to GitHub
2. New Web Service on Render → connect repo → set root dir to `backend`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables in Render dashboard

### Frontend (Vercel)
1. Import repo on Vercel → set root dir to `frontend`
2. Add env var: `VITE_API_URL=https://your-backend.onrender.com`
3. Deploy

---

## Sample Test Inputs

### Python (Bugs + Security)
```python
import sqlite3
def get_user(id):
    conn = sqlite3.connect("db.sqlite")
    query = "SELECT * FROM users WHERE id = " + str(id)  # SQL injection
    return conn.execute(query).fetchone()

SECRET = "admin123"  # hardcoded secret
def avg(nums): return sum(nums) / len(nums)  # division by zero risk
```

### JavaScript (XSS)
```javascript
function showUser(name) {
  document.getElementById('output').innerHTML = name;  // XSS
}
const password = "secret123";  // hardcoded
```

---

## Features

- **Bug Detection** — Logic errors, null refs, unhandled exceptions
- **Security Analysis** — OWASP Top 10, hardcoded secrets, injection flaws
- **Performance** — N+1 queries, O(n²) loops, memory leaks
- **Code Refactoring** — Complete improved version of your code
- **GitHub Integration** — Analyze files directly from any public repo
- **File Upload** — Upload .py, .js, .java and 20+ other formats
- **20+ Languages** — Python, JS, TS, Java, Go, Rust, C++, and more
- **Quality Score** — 0-100 code health score

---

Built for the CodeRefine Business Challenge.
