# 📚 GK IntelliDocs — Industry-Grade Document Intelligence Platform

> Multi-format RAG • Hybrid Search (Vector + BM25) • Multi-LLM Routing • Cited Answers • Knowledge Graph • Analytics

---

## ⚡ Quick Start (Windows — No Docker)

### Step 1: Prerequisites

Install these before running:

| Tool | Version | Download |
|------|---------|----------|
| Python | 3.10+ | https://www.python.org/downloads/ (**Check "Add to PATH"**) |
| Node.js | 18+ | https://nodejs.org/ |

### Step 2: Get API Keys (at least one required)

| Provider | Cost | Link |
|----------|------|------|
| **Google Gemini** | ✅ Free | https://aistudio.google.com/ → Get API Key |
| **Groq** | ✅ Free | https://console.groq.com/ → API Keys |
| **Ollama** | ✅ Free (local) | https://ollama.ai/ → Download → `ollama pull llama3` |

### Step 3: Install

```
Double-click: install_windows.bat
```

This will:
- Create a Python virtual environment
- Install all backend dependencies (~2-3 min)
- Install all frontend dependencies (~1 min)
- Create your `.env` file

### Step 4: Configure API Keys

Open `backend\.env` in Notepad and add your key:

```env
GEMINI_API_KEY=your_actual_gemini_key_here
# OR
GROQ_API_KEY=your_actual_groq_key_here
# OR use Ollama (no key needed if Ollama is running)
DEFAULT_LLM=gemini
```

### Step 5: Run

```
Double-click: start_windows.bat
```

Opens two terminal windows (backend + frontend) and your browser at http://localhost:5173

---

## 🚀 Manual Start Commands (if scripts don't work)

Open **two separate Command Prompt windows**:

**Window 1 — Backend:**
```cmd
cd GK-IntelliDocs\backend
venv\Scripts\activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Window 2 — Frontend:**
```cmd
cd GK-IntelliDocs\frontend
npm run dev
```

Then open: **http://localhost:5173**

---

## 🌐 URLs

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Frontend UI |
| http://localhost:8000 | Backend API |
| http://localhost:8000/docs | Swagger API Docs |
| http://localhost:8000/health | Health check |

---

## 🏗️ Architecture

```
GK-IntelliDocs/
├── backend/                    ← FastAPI Python backend
│   ├── app/
│   │   ├── main.py             ← FastAPI app entry point
│   │   ├── api/routes/         ← REST API endpoints
│   │   │   ├── auth.py         ← Register, Login, JWT
│   │   │   ├── documents.py    ← Upload, list, delete docs
│   │   │   ├── query.py        ← Ask questions, chat history
│   │   │   ├── workspaces.py   ← Workspace management
│   │   │   └── analytics.py    ← Dashboard analytics
│   │   ├── core/               ← Config, DB, Security
│   │   ├── models/             ← SQLAlchemy ORM models
│   │   └── services/
│   │       ├── ingestion/      ← PDF, DOCX, PPTX, Excel parsers
│   │       ├── chunking/       ← Smart text chunking strategies
│   │       ├── retrieval/      ← Vector store, BM25, Hybrid search
│   │       ├── llm/            ← Multi-LLM router
│   │       ├── analysis/       ← NER, summarizer, knowledge graph
│   │       └── pipeline.py     ← Document processing orchestrator
│   ├── uploads/                ← Uploaded files (auto-created)
│   ├── chroma_db/              ← Vector database (auto-created)
│   ├── intellidocs.db          ← SQLite database (auto-created)
│   ├── .env                    ← Your configuration
│   └── requirements.txt
│
└── frontend/                   ← React + Vite + Tailwind frontend
    └── src/
        ├── pages/
        │   ├── Landing.jsx     ← Marketing homepage
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx   ← Document management + upload
        │   ├── DocumentView.jsx← Chat + Summary + Entities + Graph
        │   ├── Analytics.jsx   ← Dashboard charts
        │   └── Settings.jsx    ← LLM config, profile
        ├── components/
        │   ├── Layout.jsx      ← Sidebar + nav
        │   └── KnowledgeGraph/ ← Interactive SVG graph
        ├── context/            ← Auth + Theme contexts
        └── services/api.js     ← All API calls
```

---

## ✨ Feature Highlights

### 🔍 Hybrid Search (Not just vector search!)
Most RAG apps only do vector search. GK IntelliDocs uses:
- **Dense Vector Search** — semantic similarity via ChromaDB
- **BM25 Keyword Search** — exact keyword matching
- **Reciprocal Rank Fusion** — merges both result sets optimally

### 🤖 Multi-LLM Router
- **Gemini 1.5 Flash** — fast, free, great quality
- **Groq Llama 3.1** — extremely fast free inference
- **Ollama** — 100% local, no data leaves your machine
- **OpenAI GPT-4o** — if you provide key
- Auto-fallback chain if primary LLM fails

### 📊 Smart Document Analysis
- Executive summary generation
- Key points extraction
- Named Entity Recognition (people, orgs, dates, amounts, laws)
- Auto-generated suggested questions (domain-aware)
- Knowledge graph builder

### 💬 Cited Answers
- Every answer references exact source chunks
- Page numbers shown per citation
- Expandable source panels with full text
- Confidence scores per answer
- Thumbs up/down feedback system

---

## 🔧 Supported File Formats

| Format | Extension | Notes |
|--------|-----------|-------|
| PDF | .pdf | Text-based PDFs (scanned PDFs need Tesseract OCR) |
| Word | .docx, .doc | Full text + tables |
| PowerPoint | .pptx, .ppt | All slide text |
| Excel | .xlsx, .xls | All sheets |
| CSV | .csv | Tabular data |
| Text | .txt, .md | Plain text and Markdown |

---

## ⚙️ Environment Variables

All in `backend/.env`:

```env
# Required: At least one LLM key
GEMINI_API_KEY=...         # Free at aistudio.google.com
GROQ_API_KEY=...           # Free at console.groq.com

# Optional
OPENAI_API_KEY=...         # Paid
DEFAULT_LLM=gemini         # gemini | groq | ollama | openai

# Ollama (local, no key needed)
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3

# App settings
MAX_FILE_SIZE_MB=50
ACCESS_TOKEN_EXPIRE_MINUTES=10080
SECRET_KEY=change-this-to-something-random-in-production
```

---

## 🐛 Troubleshooting

**"Python not found"**
→ Reinstall Python from python.org, checking "Add Python to PATH"
→ Restart Command Prompt after installing

**"npm not found"**
→ Install Node.js from nodejs.org and restart terminal

**"No module named 'app'"**
→ Make sure you're in the `backend` folder with venv activated

**"LLM error: No API key configured"**
→ Edit `backend/.env` and add your Gemini or Groq API key
→ Restart the backend server

**ChromaDB error on startup**
→ Delete `backend/chroma_db/` folder and restart

**Port already in use**
→ Run `stop_windows.bat` or change port: `uvicorn app.main:app --port 8001`

---

## 📈 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI (Python 3.10+) |
| Database | SQLite (via SQLAlchemy async) |
| Vector DB | ChromaDB (persistent, local) |
| Embeddings | Sentence-Transformers |
| BM25 Search | rank-bm25 |
| PDF Parsing | PyMuPDF |
| LLMs | Gemini / Groq / Ollama / OpenAI |
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Auth | JWT (python-jose) |

---

Built by GK — Industry-grade document intelligence. 🚀
