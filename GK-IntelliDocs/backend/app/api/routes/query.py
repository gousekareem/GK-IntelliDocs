import time
import uuid
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional, List
import json

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.document import Document
from app.models.query_log import QueryLog
from app.services.retrieval.hybrid_search import hybrid_search
from app.services.analysis import generate_rag_answer
from app.services.llm.router import get_available_llms

router = APIRouter(prefix="/query", tags=["query"])

# In-memory session storage (for chat history)
_sessions: dict = {}

class QueryRequest(BaseModel):
    question: str
    document_id: int
    llm: Optional[str] = None
    session_id: Optional[str] = None
    n_results: int = 6

class FeedbackRequest(BaseModel):
    query_id: int
    feedback: int  # 1 or -1

@router.post("/ask")
async def ask_question(
    req: QueryRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    start = time.time()

    # Get document
    result = await db.execute(
        select(Document).where(Document.id == req.document_id, Document.owner_id == current_user.id)
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if doc.status != "ready":
        raise HTTPException(status_code=400, detail=f"Document is not ready yet (status: {doc.status})")

    # Get or create session
    session_id = req.session_id or str(uuid.uuid4())
    if session_id not in _sessions:
        _sessions[session_id] = []

    chat_history = _sessions[session_id]

    # Hybrid search
    chunks = hybrid_search(doc.collection_name, req.question, n_results=req.n_results)

    # Generate answer
    result_data = await generate_rag_answer(
        question=req.question,
        context_chunks=chunks,
        chat_history=chat_history,
        llm=req.llm,
        doc_name=doc.original_filename
    )

    # Update chat history
    chat_history.append({"role": "user", "content": req.question})
    chat_history.append({"role": "assistant", "content": result_data["answer"]})
    # Keep last 10 messages
    _sessions[session_id] = chat_history[-10:]

    latency = round((time.time() - start) * 1000, 2)

    # Log query
    log = QueryLog(
        question=req.question,
        answer=result_data["answer"],
        sources=result_data["sources"],
        llm_used=req.llm or "auto",
        latency_ms=latency,
        confidence_score=result_data.get("confidence", 0.0),
        session_id=session_id,
        user_id=current_user.id,
        document_id=doc.id
    )
    db.add(log)
    await db.commit()
    await db.refresh(log)

    return {
        "answer": result_data["answer"],
        "sources": result_data["sources"],
        "confidence": result_data.get("confidence", 0.0),
        "latency_ms": latency,
        "session_id": session_id,
        "query_id": log.id,
        "llm_used": req.llm or "auto"
    }

@router.post("/feedback")
async def submit_feedback(
    req: FeedbackRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(QueryLog).where(QueryLog.id == req.query_id, QueryLog.user_id == current_user.id)
    )
    log = result.scalar_one_or_none()
    if not log:
        raise HTTPException(status_code=404, detail="Query not found")

    log.feedback = req.feedback
    await db.commit()
    return {"message": "Feedback recorded"}

@router.get("/history/{document_id}")
async def get_chat_history(
    document_id: int,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(QueryLog)
        .where(QueryLog.document_id == document_id, QueryLog.user_id == current_user.id)
        .order_by(QueryLog.created_at.desc())
        .limit(limit)
    )
    logs = result.scalars().all()
    return [
        {
            "id": l.id,
            "question": l.question,
            "answer": l.answer,
            "sources": l.sources,
            "llm_used": l.llm_used,
            "latency_ms": l.latency_ms,
            "confidence_score": l.confidence_score,
            "feedback": l.feedback,
            "created_at": l.created_at.isoformat(),
            "session_id": l.session_id
        }
        for l in reversed(logs)
    ]

@router.get("/llms")
async def list_llms():
    return get_available_llms()

@router.delete("/session/{session_id}")
async def clear_session(session_id: str):
    if session_id in _sessions:
        del _sessions[session_id]
    return {"message": "Session cleared"}
