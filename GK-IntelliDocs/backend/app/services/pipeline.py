"""
Document Processing Pipeline
Orchestrates ingestion → chunking → embedding → indexing → analysis
"""
import os
import time
import asyncio
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.document import Document
from app.services.ingestion import parse_document
from app.services.chunking.chunker import chunk_text
from app.services.retrieval.vector_store import index_chunks
from app.services.retrieval.bm25_search import build_bm25_index
from app.services.analysis import generate_summary, extract_entities, generate_questions, build_knowledge_graph
from app.core.database import AsyncSessionLocal

async def process_document(doc_id: int, file_path: str, file_type: str, user_id: int):
    """
    Full document processing pipeline.
    Runs as a background task.
    """
    start_time = time.time()

    async with AsyncSessionLocal() as db:
        # Fetch document
        result = await db.execute(select(Document).where(Document.id == doc_id))
        doc = result.scalar_one_or_none()
        if not doc:
            return

        try:
            # Stage 1: Parse document
            await update_doc_status(db, doc, "parsing")
            parsed = parse_document(file_path, file_type)

            if "error" in parsed and not parsed.get("text"):
                await update_doc_error(db, doc, f"Parse failed: {parsed['error']}")
                return

            text = parsed.get("text", "")
            pages = parsed.get("pages", [])

            if not text.strip():
                await update_doc_error(db, doc, "No text could be extracted from the document")
                return

            # Stage 2: Chunk text
            await update_doc_status(db, doc, "chunking")
            chunks = chunk_text(text, pages, chunk_size=800, chunk_overlap=150, strategy="sentence")

            if not chunks:
                await update_doc_error(db, doc, "Document chunking produced no chunks")
                return

            # Stage 3: Index in vector store
            await update_doc_status(db, doc, "indexing")
            collection_name = f"doc_{doc_id}_{user_id}"
            index_chunks(collection_name, chunks, doc_id, doc.original_filename)

            # Stage 4: Build BM25 index
            build_bm25_index(collection_name, chunks)

            # Stage 5: AI Analysis (summary, entities, questions)
            await update_doc_status(db, doc, "analyzing")

            # Run analysis tasks concurrently
            summary_task = generate_summary(text)
            entities_task = extract_entities(text)

            summary_result, entities_result = await asyncio.gather(
                summary_task, entities_task, return_exceptions=True
            )

            if isinstance(summary_result, Exception):
                summary_result = {"summary": "", "key_points": [], "document_type": "general", "main_topics": []}
            if isinstance(entities_result, Exception):
                entities_result = {}

            doc_type = summary_result.get("document_type", "general")

            # Generate questions
            try:
                questions = await generate_questions(text, doc_type)
            except:
                questions = []

            # Update document with results
            from datetime import datetime
            doc.status = "ready"
            doc.page_count = parsed.get("page_count", 1)
            doc.chunk_count = len(chunks)
            doc.char_count = len(text)
            doc.collection_name = collection_name
            doc.domain = doc_type
            doc.summary = summary_result.get("summary", "")
            doc.key_points = summary_result.get("key_points", [])
            doc.entities = entities_result
            doc.suggested_questions = questions
            doc.processing_time = round(time.time() - start_time, 2)
            doc.processed_at = datetime.utcnow()

            await db.commit()

        except Exception as e:
            await update_doc_error(db, doc, str(e))

async def update_doc_status(db: AsyncSession, doc: Document, status: str):
    doc.status = status
    await db.commit()

async def update_doc_error(db: AsyncSession, doc: Document, error: str):
    doc.status = "failed"
    doc.error_message = error[:500]
    await db.commit()
