<div align="center">

# GK IntelliDocs

### Industry-Grade Document Intelligence Platform

*Multi-format RAG · Hybrid Search · Multi-LLM Routing · Cited Answers · Knowledge Graphs · Analytics*

---

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-0.5-FF6B35?style=for-the-badge)](https://trychroma.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<br/>

> **GK IntelliDocs** transforms static documents into intelligent, conversational knowledge bases.
> Upload any document — PDF, Word, PowerPoint, Excel, CSV, or plain text — and start asking questions.
> Every answer is cited, every source is traceable, and every interaction is logged and analysed.

<br/>

[🚀 Quick Start](#-quick-start) · [🏗️ Architecture](#️-architecture) · [✨ Features](#-features) · [📡 API Reference](#-api-reference) · [🔧 Configuration](#-configuration) · [🤝 Contributing](#-contributing)

</div>

---

##  Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#️-architecture)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Configuration](#-configuration)
- [Supported File Formats](#-supported-file-formats)
- [Document Processing Pipeline](#-document-processing-pipeline)
- [Retrieval & Search Engine](#-retrieval--search-engine)
- [LLM Router](#-llm-router)
- [API Reference](#-api-reference)
- [Frontend Pages](#-frontend-pages)
- [Data Models](#-data-models)
- [Analytics & Observability](#-analytics--observability)
- [Security](#-security)
- [Troubleshooting](#-troubleshooting)
- [Known Limitations](#-known-limitations)
- [Roadmap](#-roadmap)

---

## Overview

GK IntelliDocs is a **self-contained, zero-cost document intelligence platform** built for developers, researchers, legal professionals, analysts, and anyone who needs to extract insights from documents at speed.

Unlike basic chatbots that hallucinate and make up sources, GK IntelliDocs uses **Retrieval-Augmented Generation (RAG)** — every answer is grounded in the actual text of your uploaded documents, with inline `[Source N]` citations that point back to the exact page and chunk. You can expand any source to read the full context.

The platform runs entirely on your local machine — no cloud subscription required. It uses **free LLM providers** (Google Gemini, Groq) or a **local Ollama model**, and stores all data in SQLite + ChromaDB on disk. There is no Docker requirement, no Kubernetes, and no external database service to manage.

### Who is it for?

| User Type | Use Case |
|-----------|----------|
|  Legal professionals | Query contracts, find clauses, extract parties and obligations |
|  Financial analysts | Interrogate reports, find figures, compare across documents |
|  Researchers | Chat with papers, extract methodology, generate literature questions |
|  Engineers | Query technical specs, architecture docs, API references |
|  HR teams | Screen resumes, extract qualifications, compare candidates |
|  Medical staff | Query clinical documents, extract dosages and recommendations |

---

##  Features

###  Hybrid Search (Vector + BM25 + RRF)

Most RAG applications only perform vector similarity search. GK IntelliDocs uses **three retrieval mechanisms fused together**:

- **Dense Vector Search** via ChromaDB — finds semantically similar passages even when phrasing differs
- **BM25 Keyword Search** — finds exact term matches that vector search misses
- **Reciprocal Rank Fusion (RRF)** — mathematically optimal merging of both ranked lists

This combination significantly outperforms either method alone, especially for technical documents with domain-specific terminology.

###  Multi-LLM Router with Auto-Fallback

Configure any combination of LLM providers. The router selects the best available provider and automatically falls back if one fails:

```
Gemini 1.5 Flash  →  Groq Llama 3.1  →  Ollama (local)  →  OpenAI GPT-4o
```

Switch LLMs per-query from the UI — no restart required.

###  Multi-Format Ingestion

- **PDF** — page-by-page text extraction via PyMuPDF with page number tracking
- **DOCX** — paragraphs + table cells via python-docx
- **PPTX** — all slide text frames, slide-number tagged
- **XLSX / XLS / CSV** — all sheets via pandas, column-name-aware
- **TXT / MD** — raw UTF-8 with full text indexing

### 💬 Cited, Conversational Answers

- Inline `[Source 1]`, `[Source 2]` citations in every answer
- Expandable source panels showing the full chunk text
- Page number displayed per source
- Per-answer confidence score
- Multi-turn conversation with session memory (last 3 exchanges used as context)
- 👍/👎 feedback system logged per query

###  Smart Document Analysis

Every document is automatically analysed on upload:

| Analysis Type | Output |
|---------------|--------|
| Executive Summary | 2–3 paragraph overview |
| Key Points | Up to 5 bullet-point takeaways |
| Domain Detection | legal / financial / academic / medical / hr / technical / general |
| Named Entity Recognition | People, organisations, locations, dates, amounts, laws, technologies |
| Suggested Questions | 8 domain-aware questions tailored to the document type |
| Knowledge Graph | Entity relationship graph with nodes and labelled edges |

###  Analytics Dashboard

- Queries over time (7-day line chart)
- Document domain distribution (pie chart)
- Top documents by query count (bar chart)
- Average latency and confidence score tracking
- Recent query log

###  Workspaces

Organise documents into colour-coded, icon-tagged workspaces for project-based organisation.

---

##  Tech Stack

### Backend

| Technology | Version | Role |
|------------|---------|------|
| **FastAPI** | 0.111.0 | Async REST API framework |
| **Uvicorn** | 0.29.0 | ASGI server |
| **SQLAlchemy** | 2.0.30 | Async ORM |
| **aiosqlite** | 0.20.0 | Async SQLite driver |
| **ChromaDB** | 0.5.0 | Persistent local vector database |
| **Sentence-Transformers** | 3.0.1 | Text embedding (all-MiniLM-L6-v2, 384-dim) |
| **rank-bm25** | 0.2.2 | BM25Okapi keyword index |
| **PyMuPDF** | 1.24.3 | PDF text extraction |
| **python-docx** | 1.1.2 | Word document parsing |
| **python-pptx** | 0.6.23 | PowerPoint parsing |
| **pandas + openpyxl** | 2.2.2 / 3.1.2 | Excel and CSV parsing |
| **google-generativeai** | 0.7.2 | Gemini API client |
| **groq** | 0.9.0 | Groq Cloud API client |
| **httpx** | 0.27.0 | Async HTTP (Ollama + OpenAI) |
| **python-jose** | 3.3.0 | JWT encoding / decoding |
| **passlib[bcrypt]** | 1.7.4 | Password hashing |
| **pydantic-settings** | 2.2.1 | Environment variable management |

### Frontend

| Technology | Version | Role |
|------------|---------|------|
| **React** | 18.3.1 | UI component framework |
| **Vite** | 5.2.13 | Build tool and dev server |
| **React Router DOM** | 6.23.1 | Client-side routing |
| **Tailwind CSS** | 3.4.4 | Utility-first styling |
| **Axios** | 1.7.2 | HTTP client with auth interceptor |
| **Recharts** | 2.12.7 | Charts for Analytics dashboard |
| **Framer Motion** | 11.2.11 | Page and element animations |
| **Lucide React** | 0.383.0 | Icon library |
| **React Dropzone** | 14.2.3 | Drag-and-drop file upload |
| **React Markdown** | 9.0.1 | Render LLM answers as Markdown |
| **date-fns** | 3.6.0 | Date formatting |

---

##  Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         BROWSER  (React SPA)                            │
│                                                                         │
│   /            /login    /register    /app           /app/doc/:id       │
│  Landing  →  Auth Pages         Dashboard  →   DocumentView            │
│                                     ↕                    ↕             │
│                               Analytics            Chat · Summary       │
│                               Settings          Entities · Graph        │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │  REST JSON  (port 5173 → 8000 via Vite proxy)
┌───────────────────────────────▼─────────────────────────────────────────┐
│                     FastAPI Backend  (port 8000)                        │
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │ /api/auth   │  │/api/documents│  │/api/query│  │/api/workspaces   │ │
│  │  register   │  │  upload      │  │  ask     │  │  create/list     │ │
│  │  login      │  │  list/get    │  │  history │  │  update/delete   │ │
│  │  me         │  │  status      │  │  feedback│  └──────────────────┘ │
│  └─────────────┘  │  knowledge-  │  │  llms    │  ┌──────────────────┐ │
│                   │  graph       │  └──────────┘  │/api/analytics    │ │
│                   │  delete      │                │  dashboard       │ │
│                   └─────────────┘                └──────────────────┘ │
├─────────────────────────────────────────────────────────────────────────┤
│                       Services Layer                                    │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │               Document Processing Pipeline                       │  │
│  │  Upload → Parse → Chunk → Vector Index → BM25 → Analyse → Ready │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  ┌──────────────┐  ┌───────────────────┐  ┌──────────────────────────┐ │
│  │  Ingestion   │  │    Retrieval       │  │     Analysis             │ │
│  │  pdf_parser  │  │  vector_store.py  │  │  generate_summary()      │ │
│  │  docx_parser │  │  bm25_search.py   │  │  extract_entities()      │ │
│  │  pptx_parser │  │  hybrid_search.py │  │  generate_questions()    │ │
│  │  excel_parser│  │  (RRF fusion)     │  │  build_knowledge_graph() │ │
│  └──────────────┘  └───────────────────┘  │  generate_rag_answer()   │ │
│                                           └──────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │                      LLM Router                                   │ │
│  │   Gemini 1.5 Flash → Groq Llama 3.1 → Ollama → OpenAI GPT-4o     │ │
│  └────────────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────────────┤
│                        Storage Layer                                    │
│                                                                         │
│  ┌──────────────────┐  ┌──────────────────┐  ┌───────────────────────┐ │
│  │  SQLite          │  │  ChromaDB        │  │  BM25 In-Memory       │ │
│  │  intellidocs.db  │  │  chroma_db/      │  │  (keyed by            │ │
│  │                  │  │                  │  │   collection_name)    │ │
│  │  users           │  │  Per-document    │  │                       │ │
│  │  documents       │  │  collections     │  │  Rebuilt on upload;   │ │
│  │  workspaces      │  │  (doc_{id}_{uid})│  │  lost on restart      │ │
│  │  query_logs      │  │  cosine distance │  │                       │ │
│  └──────────────────┘  └──────────────────┘  └───────────────────────┘ │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  uploads/   (raw uploaded files, UUID-prefixed filenames)        │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

##  Project Structure

```
GK-IntelliDocs/
│
├── 📄 README.md
├── 🪟 install_windows.bat          ← One-click install (Windows)
├── 🪟 start_windows.bat            ← One-click start (Windows)
├── 🪟 stop_windows.bat             ← Kill all dev servers
├── ⚡ start.ps1                    ← PowerShell launcher
│
├── backend/                        ← FastAPI Python backend
│   ├── requirements.txt
│   ├── .env.example                ← Copy to .env and fill in keys
│   │
│   └── app/
│       ├── __init__.py
│       ├── main.py                 ← FastAPI app + CORS + lifespan
│       │
│       ├── core/
│       │   ├── config.py           ← Pydantic settings (reads .env)
│       │   ├── database.py         ← Async SQLAlchemy engine + session
│       │   └── security.py         ← bcrypt hashing + JWT + auth dep
│       │
│       ├── models/
│       │   ├── __init__.py
│       │   ├── user.py             ← User ORM model
│       │   ├── document.py         ← Document ORM model (rich metadata)
│       │   ├── workspace.py        ← Workspace ORM model
│       │   └── query_log.py        ← QueryLog ORM model (analytics)
│       │
│       ├── api/
│       │   └── routes/
│       │       ├── __init__.py
│       │       ├── auth.py         ← POST /register, /login; GET /me
│       │       ├── documents.py    ← Upload, list, get, status, graph, delete
│       │       ├── query.py        ← Ask, feedback, history, llms, clear
│       │       ├── workspaces.py   ← CRUD for workspaces
│       │       └── analytics.py    ← GET /dashboard (all metrics)
│       │
│       └── services/
│           ├── pipeline.py         ← 6-stage background processing orchestrator
│           │
│           ├── ingestion/
│           │   ├── __init__.py     ← parse_document() router
│           │   ├── pdf_parser.py   ← PyMuPDF page-by-page extraction
│           │   ├── docx_parser.py  ← python-docx paragraphs + tables
│           │   ├── pptx_parser.py  ← python-pptx slide text frames
│           │   └── excel_parser.py ← pandas multi-sheet + CSV
│           │
│           ├── chunking/
│           │   ├── __init__.py
│           │   └── chunker.py      ← Sentence-aware, semantic, recursive strategies
│           │
│           ├── retrieval/
│           │   ├── __init__.py
│           │   ├── vector_store.py ← ChromaDB index + cosine search
│           │   ├── bm25_search.py  ← BM25Okapi in-memory keyword search
│           │   └── hybrid_search.py← RRF fusion of vector + BM25
│           │
│           ├── llm/
│           │   ├── __init__.py
│           │   └── router.py       ← Multi-LLM dispatch + auto-fallback
│           │
│           └── analysis/
│               └── __init__.py     ← Summary, NER, questions, graph, RAG answer
│
└── frontend/                       ← React + Vite + Tailwind SPA
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    │
    └── src/
        ├── main.jsx                ← React DOM root mount
        ├── App.jsx                 ← Router + ProtectedRoute + providers
        ├── index.css               ← Tailwind directives + custom tokens
        │
        ├── context/
        │   ├── AuthContext.jsx     ← JWT state + localStorage persistence
        │   └── ThemeContext.jsx    ← Dark/light mode toggle
        │
        ├── services/
        │   └── api.js              ← Axios instance + auth interceptor + all API calls
        │
        ├── pages/
        │   ├── Landing.jsx         ← Marketing homepage (no auth required)
        │   ├── Login.jsx           ← Email + password login form
        │   ├── Register.jsx        ← Account registration form
        │   ├── Dashboard.jsx       ← Document grid + drag-drop upload + workspace filter
        │   ├── DocumentView.jsx    ← Chat · Summary · Entities · Knowledge Graph tabs
        │   ├── Analytics.jsx       ← Charts + metrics dashboard
        │   └── Settings.jsx        ← Profile + LLM config + theme
        │
        └── components/
            ├── Layout.jsx          ← Sidebar navigation + top bar + Outlet
            └── KnowledgeGraph/
                └── KnowledgeGraph.jsx ← Interactive draggable SVG graph
```

---

##  Quick Start

### Prerequisites

| Requirement | Minimum Version | Download |
|-------------|----------------|---------|
| **Python** | 3.10+ | [python.org](https://www.python.org/downloads/) — ✅ check **"Add to PATH"** |
| **Node.js** | 18+ | [nodejs.org](https://nodejs.org/) |
| **API Key** | At least one | See [LLM Providers](#-llm-router) below |

### Option A — Windows (One-Click)

```bat
REM Step 1: Install everything
install_windows.bat

REM Step 2: Add your API key to backend\.env (open in Notepad)

REM Step 3: Launch
start_windows.bat
```

Two terminal windows open automatically. Your browser navigates to **http://localhost:5173**.

To stop all servers:

```bat
stop_windows.bat
```

---

### Option B — Manual Setup (Windows / macOS / Linux)

#### 1. Clone or unzip the project

```bash
cd GK-IntelliDocs
```

#### 2. Set up the Python backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# macOS / Linux
source venv/bin/activate

# Windows
venv\Scripts\activate

# Install dependencies (~2–3 minutes, downloads ML models on first run)
pip install -r requirements.txt

# Create your environment file
cp .env.example .env
```

#### 3. Configure your `.env` file

Open `backend/.env` in any text editor and add **at least one** LLM API key:

```env
GEMINI_API_KEY=your_gemini_key_here      # Free at aistudio.google.com
GROQ_API_KEY=your_groq_key_here          # Free at console.groq.com
DEFAULT_LLM=gemini
SECRET_KEY=change-this-to-a-random-32-char-string-in-production
```

#### 4. Start the backend

```bash
# From the backend/ directory with venv active
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

You should see:

```
✅ GK IntelliDocs API started
📁 Upload dir: uploads
🗄️  Vector DB: chroma_db
🤖 Default LLM: gemini
INFO:     Uvicorn running on http://0.0.0.0:8000
```

#### 5. Start the frontend

```bash
# Open a new terminal
cd GK-IntelliDocs/frontend

npm install          # First time only
npm run dev
```

#### 6. Open the app

| URL | What you get |
|-----|-------------|
| **http://localhost:5173** | The GK IntelliDocs UI |
| **http://localhost:8000/docs** | Interactive Swagger API explorer |
| **http://localhost:8000/redoc** | ReDoc API documentation |
| **http://localhost:8000/health** | `{ "status": "healthy", "llm": "gemini" }` |

#### 7. First use

1. Click **Register** and create your account
2. On the **Dashboard**, drag and drop a document (PDF recommended for first test)
3. Watch the status badge cycle: *processing → parsing → chunking → indexing → analyzing → **ready***
4. Click the document card to open **Document View**
5. Use the suggested questions or type your own in the **Chat** tab
6. Explore the **Summary**, **Entities**, and **Knowledge Graph** tabs

---

##  Configuration

All configuration lives in `backend/.env`. The full reference:

```env
# ── App ──────────────────────────────────────────────────────────────────────
# IMPORTANT: Change SECRET_KEY before any deployment — min 32 characters
SECRET_KEY=your-super-secret-jwt-key-change-this-in-production-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080        # 7 days — adjust for your security policy

# ── Database ─────────────────────────────────────────────────────────────────
DATABASE_URL=sqlite+aiosqlite:///./intellidocs.db

# ── LLM API Keys ─────────────────────────────────────────────────────────────
# Add the keys you have. At least one is required.
GEMINI_API_KEY=                          # Free — https://aistudio.google.com
GROQ_API_KEY=                            # Free — https://console.groq.com
OPENAI_API_KEY=                          # Paid — https://platform.openai.com
ANTHROPIC_API_KEY=                       # (reserved for future use)

# ── Ollama (local inference — no key needed) ──────────────────────────────────
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3

# ── Default LLM ───────────────────────────────────────────────────────────────
# Options: gemini | groq | ollama | openai
DEFAULT_LLM=gemini

# ── Embeddings ────────────────────────────────────────────────────────────────
# Model is downloaded automatically on first run (~90 MB)
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2

# ── Storage ───────────────────────────────────────────────────────────────────
UPLOAD_DIR=uploads
CHROMA_DIR=chroma_db
MAX_FILE_SIZE_MB=50

# ── CORS ─────────────────────────────────────────────────────────────────────
FRONTEND_URL=http://localhost:5173
```

> **⚠️ Security Note:** Never commit your `.env` file. It is already in `.gitignore`. Always rotate `SECRET_KEY` before production deployment — all existing JWTs are invalidated when this key changes.

---

##  Supported File Formats

| Format | Extensions | Parser | Notes |
|--------|-----------|--------|-------|
| **PDF** | `.pdf` | PyMuPDF (`fitz`) | Text-based PDFs. Scanned/image PDFs return no text (Tesseract OCR not bundled). Extracts text per page with page numbers. |
| **Word** | `.docx`, `.doc` | python-docx | Extracts all paragraphs and table cell contents. Estimates page count as `paragraphs ÷ 30`. |
| **PowerPoint** | `.pptx`, `.ppt` | python-pptx | All slide text frames, prefixed with `[Slide N]`. Slide count = page count. |
| **Excel** | `.xlsx`, `.xls` | pandas + openpyxl | All sheets read and converted to string. Column names preserved. Sheet count = page count. |
| **CSV** | `.csv` | pandas | Read as single sheet. Column names included. |
| **Plain Text** | `.txt`, `.md` | Built-in `open()` | UTF-8 with `errors='ignore'`. Treated as single page. |

**Upload limits:**
- Maximum file size: configurable via `MAX_FILE_SIZE_MB` (default **50 MB**)
- Unsupported extensions return **HTTP 400** immediately at the upload endpoint

---

##  Document Processing Pipeline

When a file is uploaded, the route handler saves it and immediately returns `{ status: "processing" }`. A FastAPI `BackgroundTask` then runs the full pipeline asynchronously. You can poll `GET /api/documents/{id}/status` to watch progress.

```
Upload
  │
  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Stage 1: PARSE                                                         │
│  Route to the correct parser based on file extension.                   │
│  Output: { text: str, pages: [{page_num, text, char_count}], ... }      │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ status = "parsing"
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Stage 2: CHUNK                                                         │
│  chunk_text(text, pages, chunk_size=800, chunk_overlap=150,             │
│             strategy="sentence")                                        │
│                                                                         │
│  Strategy: sentence_aware_chunking (default)                            │
│  • Splits on sentence boundaries using regex: (?<=[.!?])\s+             │
│  • Accumulates sentences until chunk_size (800 chars) is reached        │
│  • Carries forward the last N sentences that fit in chunk_overlap (150) │
│  • Never breaks a sentence mid-way                                      │
│                                                                         │
│  Other strategies available:                                            │
│  • semantic_chunking   — groups paragraphs (\n\n boundaries)            │
│  • recursive_chunking  — splits on [\n\n, \n, '. ', ' ', ''] cascade   │
│                                                                         │
│  Each chunk: { text, chunk_index, page_num, char_count, word_count }    │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ status = "chunking"
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Stage 3: VECTOR INDEX                                                  │
│  collection_name = f"doc_{doc_id}_{user_id}"                            │
│                                                                         │
│  1. Generate embeddings in batches of 100 via SentenceTransformer       │
│     (all-MiniLM-L6-v2, 384-dimensional dense vectors)                   │
│  2. Create ChromaDB collection with cosine distance (hnsw:space=cosine) │
│  3. Insert texts + embeddings + metadata (doc_id, filename,             │
│     chunk_index, page_num, word_count)                                  │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ status = "indexing"
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Stage 4: BM25 INDEX                                                    │
│  Tokenise all chunk texts (lowercase, regex: \b[a-z0-9]+\b)             │
│  Build BM25Okapi index stored in _bm25_indices dict (in-memory)         │
│  Key = collection_name                                                  │
│  Note: lost on server restart                                           │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ status = "indexing"
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Stage 5: AI ANALYSIS (concurrent via asyncio.gather)                   │
│                                                                         │
│  ┌───────────────────────┐   ┌─────────────────────────────────────┐   │
│  │  generate_summary()   │   │  extract_entities()                 │   │
│  │  • Truncate to 8000   │   │  • Truncate to 6000 chars           │   │
│  │    chars              │   │  • NER: people, organizations,      │   │
│  │  • Prompt LLM for     │   │    locations, dates, amounts,       │   │
│  │    JSON: summary,     │   │    laws_clauses, technologies       │   │
│  │    key_points,        │   │  • Max 10 items per category        │   │
│  │    document_type,     │   │  • Returns dict of lists            │   │
│  │    main_topics        │   │                                     │   │
│  └───────────────────────┘   └─────────────────────────────────────┘   │
│                                                                         │
│  Then: generate_questions(text, doc_type)                               │
│  • Domain-aware hints (e.g., legal → focus on parties, obligations)     │
│  • Returns list of 8 suggested questions                                │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ status = "analyzing"
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Stage 6: FINALISE                                                      │
│  Update Document record:                                                │
│  status="ready", page_count, chunk_count, char_count,                   │
│  collection_name, domain, summary, key_points, entities,                │
│  suggested_questions, processing_time, processed_at                     │
│                                                                         │
│  On any unhandled exception: status="failed", error_message (≤500 chars)│
└─────────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
                            ✅ READY — document is fully queryable
```

---

##  Retrieval & Search Engine

### Query Flow

When you ask a question, the following happens:

```
User Question
      │
      ▼
hybrid_search(collection_name, question, n_results=6)
      │
      ├──────────────────────┬──────────────────────┐
      │                      │                      │
      ▼                      ▼                      │
vector_search()          bm25_search()              │
  • Embed query          • Tokenise query            │
  • Query ChromaDB       • BM25Okapi.get_scores()    │
  • cosine similarity    • Normalise by max score    │
  • Returns top-N        • Returns top-N (score > 0) │
  • score = 1 - distance                             │
      │                      │                      │
      └──────────┬───────────┘                      │
                 ▼                                  │
        reciprocal_rank_fusion()                    │
          For each doc d in each ranked list:       │
          RRF(d) += 1 / (60 + rank(d))             │
          Deduplicate by text[:100]                 │
          Sort descending by RRF score              │
                 │                                  │
                 ▼                                  │
         Top-N fused chunks ──────────────────────┘
                 │
                 ▼
      generate_rag_answer(question, chunks, chat_history, llm)
        • Build context: "[Source N | Page P]\n{chunk text}"
        • Include last 3 chat exchanges (6 messages)
        • System prompt: cite inline as [Source N], be precise,
          quote exact figures, admit when info is not in context
        • Call route_llm() → LLM response
        • Build sources[]: source_num, text[:300], page_num, score
        • Compute confidence = avg(top-3 chunk scores), capped at 0.95
                 │
                 ▼
      Response: { answer, sources[], confidence, latency_ms,
                  session_id, query_id, llm_used }
```

### Why Hybrid Search?

| Scenario | Vector Only | BM25 Only | Hybrid |
|---------|------------|-----------|--------|
| "What does the contract say about termination?" | ✅ Good (semantic) | ✅ Good (keyword) | ✅✅ Best |
| "Find all mentions of Section 14.3(b)" | ❌ May miss exact ref | ✅ Exact match | ✅ Best |
| "Summarise the executive compensation policy" | ✅ Semantic match | ⚠️ May miss synonyms | ✅✅ Best |
| Domain jargon: "MFN clause", "EBITDA multiple" | ⚠️ Embedding may drift | ✅ Exact keywords | ✅✅ Best |

---

##  LLM Router

### Provider Comparison

| Provider | Model | Tier | Speed | Quality | Key Required |
|----------|-------|------|-------|---------|-------------|
| **Gemini** | gemini-1.5-flash | Free | Fast | ⭐⭐⭐⭐ | `GEMINI_API_KEY` from [aistudio.google.com](https://aistudio.google.com) |
| **Groq** | llama-3.1-8b-instant | Free | Extremely fast | ⭐⭐⭐ | `GROQ_API_KEY` from [console.groq.com](https://console.groq.com) |
| **Ollama** | llama3 (configurable) | Free (local) | Depends on hardware | ⭐⭐⭐ | None — needs [Ollama](https://ollama.ai) running |
| **OpenAI** | gpt-4o-mini | Paid | Fast | ⭐⭐⭐⭐⭐ | `OPENAI_API_KEY` from [platform.openai.com](https://platform.openai.com) |

### Routing Logic

```python
# 1. If a specific llm is requested and its key exists → use it
# 2. Otherwise use DEFAULT_LLM from .env
# 3. Auto-fallback chain if DEFAULT_LLM has no key:
#    Gemini → Groq → Ollama

if chosen == "gemini" and GEMINI_API_KEY:   → call_gemini()
elif chosen == "groq" and GROQ_API_KEY:     → call_groq()
elif chosen == "ollama":                    → call_ollama()
elif chosen == "openai" and OPENAI_API_KEY: → call_openai()
else:                                       → auto-fallback chain
```

### Setting Up Ollama (Local, Free, Private)

```bash
# 1. Download Ollama from https://ollama.ai
# 2. Pull the model (run once, ~4 GB)
ollama pull llama3

# 3. Ollama runs automatically on http://localhost:11434
# 4. Set in .env:
DEFAULT_LLM=ollama
OLLAMA_MODEL=llama3
```

Ollama keeps all data on your machine — nothing is sent to any external server.

---

## 📡 API Reference

> Full interactive docs at **http://localhost:8000/docs** (Swagger UI)

All protected endpoints require:
```
Authorization: Bearer <your_jwt_token>
```

### Authentication — `/api/auth`

#### `POST /api/auth/register`

Create a new user account.

**Request body:**
```json
{
  "email": "user@example.com",
  "username": "myusername",
  "password": "securepassword",
  "full_name": "My Name"
}
```

**Response `200`:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "myusername",
    "full_name": "My Name"
  }
}
```

**Errors:** `400` email already registered · `400` username already taken

---

#### `POST /api/auth/login`

**Request body:**
```json
{ "email": "user@example.com", "password": "securepassword" }
```

**Response `200`:** Same shape as register.

**Errors:** `401` invalid email or password

---

#### `GET /api/auth/me` 🔒

Returns the current user's profile including `created_at`.

---

### Documents — `/api/documents`

#### `POST /api/documents/upload` 🔒

Upload a document. Uses `multipart/form-data`.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | File | ✅ | The document file |
| `workspace_id` | int | ❌ | Associate with a workspace |

**Response `200`:**
```json
{
  "id": 42,
  "filename": "Q3-Financial-Report.pdf",
  "status": "processing",
  "message": "Document uploaded successfully. Processing in background."
}
```

**Errors:** `400` unsupported file type · `400` file too large · `401` unauthorized

---

#### `GET /api/documents/` 🔒

List all documents for the current user. Optional `?workspace_id=` filter.

**Response** — array of document objects:
```json
[
  {
    "id": 42,
    "filename": "Q3-Financial-Report.pdf",
    "file_type": "pdf",
    "file_size": 2048576,
    "status": "ready",
    "page_count": 45,
    "chunk_count": 187,
    "domain": "financial",
    "workspace_id": null,
    "uploaded_at": "2026-05-09T14:32:11",
    "processing_time": 23.4
  }
]
```

---

#### `GET /api/documents/{doc_id}` 🔒

Returns full document detail including `summary`, `key_points`, `entities`, `suggested_questions`, `error_message`, `char_count`.

---

#### `GET /api/documents/{doc_id}/status` 🔒

Lightweight polling endpoint. Returns:
```json
{
  "id": 42,
  "status": "analyzing",
  "error_message": "",
  "chunk_count": 187,
  "page_count": 45,
  "processing_time": 18.2
}
```

Poll every 2 seconds until `status` is `"ready"` or `"failed"`.

---

#### `GET /api/documents/{doc_id}/knowledge-graph` 🔒

Returns a knowledge graph built from the document's extracted entities.

```json
{
  "nodes": [
    { "id": "1", "label": "Acme Corp", "type": "organization" },
    { "id": "2", "label": "John Smith", "type": "person" },
    { "id": "3", "label": "January 2025", "type": "date" }
  ],
  "edges": [
    { "source": "2", "target": "1", "relationship": "CEO of" },
    { "source": "1", "target": "3", "relationship": "founded in" }
  ]
}
```

**Errors:** `400` document not ready yet

---

#### `DELETE /api/documents/{doc_id}` 🔒

Deletes the document record, raw file from disk, and its ChromaDB collection.

---

### Query — `/api/query`

#### `POST /api/query/ask` 🔒

Ask a question about a document.

**Request body:**
```json
{
  "question": "What are the termination clauses?",
  "document_id": 42,
  "llm": "gemini",
  "session_id": "optional-uuid-for-multi-turn",
  "n_results": 6
}
```

| Field | Default | Description |
|-------|---------|-------------|
| `llm` | `DEFAULT_LLM` | Override LLM for this query |
| `session_id` | auto-generated | Pass back the returned `session_id` for multi-turn chat |
| `n_results` | `6` | Number of chunks to retrieve (more = more context, slower) |

**Response `200`:**
```json
{
  "answer": "The contract may be terminated by either party with 30 days written notice [Source 1]. In cases of material breach, the non-breaching party may terminate immediately [Source 3].",
  "sources": [
    {
      "source_num": 1,
      "text": "Either party may terminate this Agreement upon thirty (30) days...",
      "page_num": 12,
      "filename": "contract.pdf",
      "score": 0.847
    }
  ],
  "confidence": 0.82,
  "latency_ms": 1240.5,
  "session_id": "f3a8c2d1-...",
  "query_id": 99,
  "llm_used": "gemini"
}
```

**Errors:** `404` document not found · `400` document not ready

---

#### `POST /api/query/feedback` 🔒

```json
{ "query_id": 99, "feedback": 1 }
```

`feedback`: `1` = 👍 thumbs up, `-1` = 👎 thumbs down.

---

#### `GET /api/query/history/{document_id}` 🔒

Returns last N Q&A pairs (default 20) in chronological order.

---

#### `GET /api/query/llms`

Returns available LLMs and their status (no auth required):
```json
[
  { "id": "gemini", "name": "Gemini 1.5 Flash", "provider": "Google", "status": "available" },
  { "id": "groq", "name": "Llama 3.1 (Groq)", "provider": "Groq", "status": "no_key" },
  { "id": "ollama", "name": "Ollama (llama3)", "provider": "Local", "status": "check_running" }
]
```

---

#### `DELETE /api/query/session/{session_id}` 🔒

Clears the in-memory chat history for the given session.

---

### Workspaces — `/api/workspaces`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/workspaces/` | Create workspace. Body: `name`, `description`, `color` (hex), `icon` |
| `GET` | `/api/workspaces/` | List all workspaces with `document_count` |
| `GET` | `/api/workspaces/{id}` | Get single workspace |
| `PUT` | `/api/workspaces/{id}` | Update `name`, `description`, or `color` |
| `DELETE` | `/api/workspaces/{id}` | Delete workspace (documents are unlinked, not deleted) |

---

### Analytics — `/api/analytics`

#### `GET /api/analytics/dashboard` 🔒

Returns a single comprehensive payload:

```json
{
  "overview": {
    "total_documents": 24,
    "ready_documents": 21,
    "total_queries": 312,
    "total_chunks": 8940,
    "avg_latency_ms": 1340.5,
    "avg_confidence": 0.763
  },
  "queries_over_time": [
    { "date": "2026-05-03", "queries": 12 },
    { "date": "2026-05-04", "queries": 28 }
  ],
  "document_types": [
    { "type": "legal", "count": 8 },
    { "type": "financial", "count": 6 }
  ],
  "recent_queries": [
    {
      "question": "What is the effective date of the agreement?",
      "latency_ms": 980.2,
      "confidence": 0.88,
      "created_at": "2026-05-09T15:42:00"
    }
  ],
  "top_documents": [
    { "id": 3, "filename": "master-agreement.pdf", "query_count": 47, "domain": "legal" }
  ]
}
```

---

##  Frontend Pages

### `/` — Landing Page

Marketing homepage with feature highlights, tech stack showcase, and CTAs to Register and Login. Fully public, no authentication required.

### `/login` — Login

Email + password form. On success, the JWT is stored in `localStorage` and `AuthContext` state. Redirects to `/app` (Dashboard).

### `/register` — Register

Account creation form with email, username, password, and optional full name fields. Token is issued immediately on registration.

### `/app` — Dashboard

The main document management interface:

- **Workspace selector** — filter documents by workspace or view all
- **Upload zone** — drag-and-drop or click to select files; shows upload progress bar
- **Document card grid** — each card shows filename, type badge, status badge, page count, chunk count, domain, and upload time
- **Status polling** — cards with non-terminal status (not `ready`/`failed`) auto-poll every 2 seconds
- **Delete** — confirmation dialog before deletion

### `/app/doc/:id` — Document View

The intelligence interface, organised in four tabs:

| Tab | Content |
|-----|---------|
| **Chat** | Multi-turn conversational Q&A. Suggested question chips for quick start. Per-message: cited answer (Markdown rendered), expandable sources with page numbers and scores, confidence badge, latency display, 👍/👎 feedback, LLM selector dropdown. |
| **Summary** | AI-generated executive summary + bulleted key points |
| **Entities** | NER results grouped by category (People, Organisations, Locations, Dates, Amounts, Laws/Clauses, Technologies) as badge chips |
| **Knowledge Graph** | Interactive SVG — draggable nodes colour-coded by type, labelled edges showing relationships, supports pan and zoom |

### `/app/analytics` — Analytics

- Line chart: queries per day (last 7 days)
- Pie chart: document domain distribution
- Bar chart: top 5 most-queried documents
- Overview metric cards
- Recent query log table

### `/app/settings` — Settings

- Edit profile (full name)
- LLM configuration panel with live provider status
- Dark / light mode toggle

---

##  Data Models

### User

```
users
├── id              INTEGER PRIMARY KEY
├── email           STRING UNIQUE NOT NULL
├── username        STRING UNIQUE NOT NULL
├── hashed_password STRING NOT NULL             ← bcrypt hash
├── full_name       STRING DEFAULT ''
├── is_active       BOOLEAN DEFAULT TRUE
└── created_at      DATETIME DEFAULT utcnow()
```

### Document

```
documents
├── id                  INTEGER PRIMARY KEY
├── filename            STRING NOT NULL          ← UUID-prefixed internal name
├── original_filename   STRING NOT NULL          ← User-facing name
├── file_type           STRING NOT NULL          ← pdf | docx | pptx | xlsx | csv | txt | md
├── file_size           INTEGER DEFAULT 0        ← bytes
├── file_path           STRING NOT NULL          ← absolute path on disk
├── status              STRING DEFAULT 'processing'
│                                               ← processing | parsing | chunking |
│                                                  indexing | analyzing | ready | failed
├── page_count          INTEGER DEFAULT 0
├── chunk_count         INTEGER DEFAULT 0
├── char_count          INTEGER DEFAULT 0
├── processing_time     FLOAT DEFAULT 0.0        ← seconds
├── domain              STRING DEFAULT 'general'
│                                               ← legal | financial | academic |
│                                                  medical | hr | technical | general
├── summary             TEXT DEFAULT ''
├── key_points          JSON DEFAULT []
├── entities            JSON DEFAULT {}          ← {people: [], organizations: [], ...}
├── suggested_questions JSON DEFAULT []
├── error_message       TEXT DEFAULT ''
├── collection_name     STRING DEFAULT ''        ← ChromaDB collection key
├── uploaded_at         DATETIME DEFAULT utcnow()
├── processed_at        DATETIME NULLABLE
├── owner_id            INTEGER FK → users.id
└── workspace_id        INTEGER FK → workspaces.id (nullable)
```

### Workspace

```
workspaces
├── id          INTEGER PRIMARY KEY
├── name        STRING NOT NULL
├── description TEXT DEFAULT ''
├── color       STRING DEFAULT '#6366f1'         ← hex accent colour
├── icon        STRING DEFAULT 'folder'          ← icon identifier
├── created_at  DATETIME DEFAULT utcnow()
└── owner_id    INTEGER FK → users.id
```

### QueryLog

```
query_logs
├── id               INTEGER PRIMARY KEY
├── question         TEXT NOT NULL
├── answer           TEXT DEFAULT ''
├── sources          JSON DEFAULT []             ← [{source_num, text, page_num, score, ...}]
├── llm_used         STRING DEFAULT ''
├── tokens_used      INTEGER DEFAULT 0           ← reserved for future use
├── latency_ms       FLOAT DEFAULT 0.0
├── confidence_score FLOAT DEFAULT 0.0
├── feedback         INTEGER NULLABLE            ← 1 = thumbs up, -1 = thumbs down
├── session_id       STRING DEFAULT ''           ← groups multi-turn exchanges
├── created_at       DATETIME DEFAULT utcnow()
├── user_id          INTEGER FK → users.id
└── document_id      INTEGER FK → documents.id (nullable)
```

---

##  Analytics & Observability

Every query is automatically logged to `query_logs` with:

- Full question and answer text
- Source chunks used (JSON)
- LLM provider selected
- End-to-end latency (measured from request receipt to response send)
- Confidence score
- User feedback (if provided)
- Session ID for conversation grouping

The analytics dashboard aggregates these logs to surface:

- **Query volume trends** — identify heavy usage periods
- **Average confidence** — track retrieval quality over time
- **Average latency** — monitor LLM response performance
- **Top documents** — understand which content drives most questions
- **Domain distribution** — see what types of documents are being used

---

##  Security

### Authentication

- Passwords hashed with **bcrypt** (via passlib) — never stored in plain text
- JWTs signed with **HS256** using `SECRET_KEY` — configurable expiry (default 7 days)
- All protected endpoints require `Authorization: Bearer <token>` header
- 401 responses on invalid/expired tokens
- Frontend auto-redirects to `/login` on any 401 via Axios interceptor

### Authorisation

- Every document, workspace, and query is scoped to `owner_id = current_user.id`
- Users can only access their own data — no cross-user data leakage possible at the query level
- Document deletion also cleans up the raw file from disk and the ChromaDB collection

### File Upload Safety

- Extension whitelist enforced: `{.pdf, .docx, .doc, .pptx, .ppt, .xlsx, .xls, .csv, .txt, .md}`
- File content is read and size-checked in memory before writing to disk
- Uploaded files are renamed to `{uuid4().hex}{ext}` — original filenames cannot cause path traversal
- CORS restricted to configured `FRONTEND_URL` + dev origins

### Production Checklist

- [ ] Change `SECRET_KEY` to a cryptographically random 32+ character string
- [ ] Set `ACCESS_TOKEN_EXPIRE_MINUTES` to match your security policy
- [ ] Restrict `FRONTEND_URL` to your actual production domain
- [ ] Deploy behind HTTPS (reverse proxy: nginx, Caddy, etc.)
- [ ] Consider adding rate limiting (e.g., slowapi) to public endpoints

---

##  Troubleshooting

### Installation Issues

| Error | Cause | Fix |
|-------|-------|-----|
| `'python' is not recognized` | Python not on PATH | Reinstall Python from python.org, check **"Add Python to PATH"**, restart terminal |
| `'npm' is not recognized` | Node.js not installed | Install Node.js 18+ from nodejs.org, restart terminal |
| `No module named 'app'` | Wrong working directory or venv not active | `cd backend`, then `venv\Scripts\activate` (Windows) or `source venv/bin/activate` |
| `pip install` fails on `chromadb` | C++ build tools missing (Windows) | Install [Visual C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) |
| `pip install` fails on `sentence-transformers` | Outdated pip | Run `pip install --upgrade pip` first |

### Runtime Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| `"LLM error: No API key configured"` | No LLM key in `.env` | Add `GEMINI_API_KEY` or `GROQ_API_KEY` to `backend/.env` and restart uvicorn |
| ChromaDB error on startup | Corrupted vector DB | Delete `backend/chroma_db/` folder — it will be recreated on restart |
| `Port 8000 already in use` | Previous server still running | Run `stop_windows.bat` or `kill $(lsof -ti:8000)` on macOS/Linux |
| `Port 5173 already in use` | Previous Vite still running | `kill $(lsof -ti:5173)` or restart terminal |
| Document stuck in `"processing"` | Background task error | Check the backend terminal for Python tracebacks |
| PDF extracts no text | Scanned / image-only PDF | PyMuPDF can only extract embedded text. OCR is not included. |
| BM25 search returns no results | Server restarted after upload | BM25 index is in-memory — re-upload the document to rebuild |
| Ollama errors in logs | Ollama not running | Run Ollama app, or `ollama serve` in a separate terminal |
| `CORS error` in browser | Frontend URL mismatch | Ensure `FRONTEND_URL=http://localhost:5173` in `.env` |

### Checking Logs

```bash
# Backend logs appear directly in the uvicorn terminal
# To filter for errors:
uvicorn app.main:app --reload 2>&1 | grep -E "ERROR|Exception|failed"

# Database inspection
sqlite3 backend/intellidocs.db ".tables"
sqlite3 backend/intellidocs.db "SELECT id, original_filename, status, error_message FROM documents;"
```

---

##  Known Limitations

| Limitation | Impact | Workaround |
|-----------|--------|-----------|
| BM25 index is in-memory | Lost on server restart | Re-upload document to rebuild; or persist indices with pickle |
| Chat session history is in-memory | Lost on server restart | History is also stored in `query_logs` table — re-fetch on restart |
| Scanned PDFs extract no text | No content from image-only PDFs | Use a pre-OCR'd PDF, or integrate pytesseract as a fallback parser |
| No multi-user document sharing | Documents are strictly private | Share via workspace export (planned) |
| Confidence score is heuristic | Not a calibrated probability | Simple average of top-3 chunk similarity scores |
| `processing_time` tracking per stage | No per-stage breakdown | Only total pipeline time is stored |
| No streaming responses | LLM answers appear all at once | SSE endpoint stubs exist (sse-starlette installed) — implementation pending |
| LangChain in requirements.txt | Adds ~200 MB but isn't used in core flow | Can be removed from `requirements.txt` to speed up install |

---

##  Roadmap

### Near-term

- [ ] **BM25 persistence** — pickle indices to disk, reload on startup
- [ ] **Session persistence** — store chat history in `query_logs`, restore on page load
- [ ] **Streaming responses** — SSE token streaming for faster perceived latency
- [ ] **Tesseract OCR fallback** — handle scanned PDFs automatically
- [ ] **Re-ranking layer** — cross-encoder model after hybrid retrieval for better precision

### Medium-term

- [ ] **Document sharing** — share specific documents or workspaces with other users
- [ ] **Bulk upload** — upload ZIP files or entire folders
- [ ] **Custom chunking profiles** — per-document chunk size and strategy overrides
- [ ] **Export** — download chat history as PDF or Markdown
- [ ] **Docker Compose** — one-command production deployment

### Long-term

- [ ] **Multi-document RAG** — query across all documents in a workspace simultaneously
- [ ] **Comparative analysis** — compare two documents side by side
- [ ] **Fine-tuned embeddings** — domain-specific embedding models for legal/medical/financial
- [ ] **API key management** — per-user LLM API keys for multi-tenant SaaS
- [ ] **Audit log** — immutable query history for compliance use cases

---

##  Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature-name`
3. Commit with clear messages: `git commit -m "feat: add streaming response support"`
4. Open a pull request with a description of what changed and why

### Development Tips

```bash
# Backend: auto-reload is on by default with --reload flag
uvicorn app.main:app --reload --port 8000

# Frontend: Vite HMR is always on
npm run dev

# Run a quick API test after changes
curl http://localhost:8000/health
curl -X POST http://localhost:8000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@test.com","password":"test"}'
```

---

##  License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.

---

<div align="center">

**Built with ❤️ by GK**

*Industry-grade document intelligence, zero cloud dependency.*

[⬆ Back to Top](#-gk-intellidocs)

</div>
