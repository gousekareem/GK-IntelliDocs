from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from app.core.config import settings
from app.core.database import create_tables
from app.api.routes import auth, documents, query, workspaces, analytics

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await create_tables()
    print(f"✅ GK IntelliDocs API started")
    print(f"📁 Upload dir: {settings.UPLOAD_DIR}")
    print(f"🗄️  Vector DB: {settings.CHROMA_DIR}")
    print(f"🤖 Default LLM: {settings.DEFAULT_LLM}")
    yield
    # Shutdown
    print("👋 GK IntelliDocs shutting down")

app = FastAPI(
    title="GK IntelliDocs API",
    description="Industry-grade RAG-powered document intelligence platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="/api")
app.include_router(documents.router, prefix="/api")
app.include_router(query.router, prefix="/api")
app.include_router(workspaces.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")

@app.get("/")
async def root():
    return {
        "name": "GK IntelliDocs API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "llm": settings.DEFAULT_LLM}
