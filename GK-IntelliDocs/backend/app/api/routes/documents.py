import os
import uuid
import time
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from typing import Optional, List

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.user import User
from app.models.document import Document
from app.services.pipeline import process_document
from app.services.retrieval.vector_store import delete_collection
from app.services.analysis import build_knowledge_graph

router = APIRouter(prefix="/documents", tags=["documents"])

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".pptx", ".ppt", ".xlsx", ".xls", ".csv", ".txt", ".md"}

@router.post("/upload")
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    workspace_id: Optional[int] = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Validate file type
    _, ext = os.path.splitext(file.filename)
    ext = ext.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type {ext} not supported. Allowed: {', '.join(ALLOWED_EXTENSIONS)}")

    # Check file size
    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File too large. Max size: {settings.MAX_FILE_SIZE_MB}MB")

    # Save file
    safe_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, safe_name)
    with open(file_path, "wb") as f:
        f.write(content)

    # Create document record
    doc = Document(
        filename=safe_name,
        original_filename=file.filename,
        file_type=ext.strip("."),
        file_size=len(content),
        file_path=file_path,
        status="processing",
        owner_id=current_user.id,
        workspace_id=workspace_id
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)

    # Start background processing
    background_tasks.add_task(
        process_document,
        doc.id, file_path, ext.strip("."), current_user.id
    )

    return {
        "id": doc.id,
        "filename": doc.original_filename,
        "status": "processing",
        "message": "Document uploaded successfully. Processing in background."
    }

@router.get("/")
async def list_documents(
    workspace_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(Document).where(Document.owner_id == current_user.id)
    if workspace_id is not None:
        query = query.where(Document.workspace_id == workspace_id)
    query = query.order_by(Document.uploaded_at.desc())

    result = await db.execute(query)
    docs = result.scalars().all()

    return [format_document(d) for d in docs]

@router.get("/{doc_id}")
async def get_document(
    doc_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = await get_user_doc(doc_id, current_user.id, db)
    return format_document(doc, detailed=True)

@router.get("/{doc_id}/status")
async def get_document_status(
    doc_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = await get_user_doc(doc_id, current_user.id, db)
    return {
        "id": doc.id,
        "status": doc.status,
        "error_message": doc.error_message,
        "chunk_count": doc.chunk_count,
        "page_count": doc.page_count,
        "processing_time": doc.processing_time
    }

@router.get("/{doc_id}/knowledge-graph")
async def get_knowledge_graph(
    doc_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = await get_user_doc(doc_id, current_user.id, db)
    if doc.status != "ready":
        raise HTTPException(status_code=400, detail="Document not ready yet")

    # Build knowledge graph from entities
    entities = doc.entities or {}
    graph = await build_knowledge_graph("", entities)
    return graph

@router.delete("/{doc_id}")
async def delete_document(
    doc_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = await get_user_doc(doc_id, current_user.id, db)

    # Delete file
    try:
        if os.path.exists(doc.file_path):
            os.remove(doc.file_path)
    except:
        pass

    # Delete vector collection
    if doc.collection_name:
        delete_collection(doc.collection_name)

    await db.delete(doc)
    await db.commit()
    return {"message": "Document deleted successfully"}

# ── Helpers ──────────────────────────────────────────────────────────────────

async def get_user_doc(doc_id: int, user_id: int, db: AsyncSession) -> Document:
    result = await db.execute(
        select(Document).where(Document.id == doc_id, Document.owner_id == user_id)
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

def format_document(doc: Document, detailed: bool = False) -> dict:
    base = {
        "id": doc.id,
        "filename": doc.original_filename,
        "file_type": doc.file_type,
        "file_size": doc.file_size,
        "status": doc.status,
        "page_count": doc.page_count,
        "chunk_count": doc.chunk_count,
        "domain": doc.domain,
        "workspace_id": doc.workspace_id,
        "uploaded_at": doc.uploaded_at.isoformat(),
        "processing_time": doc.processing_time,
    }
    if detailed:
        base.update({
            "summary": doc.summary,
            "key_points": doc.key_points or [],
            "entities": doc.entities or {},
            "suggested_questions": doc.suggested_questions or [],
            "error_message": doc.error_message,
            "char_count": doc.char_count,
        })
    return base
