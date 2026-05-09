from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.document import Document
from app.models.query_log import QueryLog

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/dashboard")
async def get_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Total documents
    doc_result = await db.execute(
        select(func.count(Document.id)).where(Document.owner_id == current_user.id)
    )
    total_docs = doc_result.scalar() or 0

    # Ready documents
    ready_result = await db.execute(
        select(func.count(Document.id)).where(
            Document.owner_id == current_user.id,
            Document.status == "ready"
        )
    )
    ready_docs = ready_result.scalar() or 0

    # Total queries
    query_result = await db.execute(
        select(func.count(QueryLog.id)).where(QueryLog.user_id == current_user.id)
    )
    total_queries = query_result.scalar() or 0

    # Total chunks
    chunks_result = await db.execute(
        select(func.sum(Document.chunk_count)).where(Document.owner_id == current_user.id)
    )
    total_chunks = chunks_result.scalar() or 0

    # Avg latency
    latency_result = await db.execute(
        select(func.avg(QueryLog.latency_ms)).where(QueryLog.user_id == current_user.id)
    )
    avg_latency = latency_result.scalar() or 0

    # Avg confidence
    conf_result = await db.execute(
        select(func.avg(QueryLog.confidence_score)).where(QueryLog.user_id == current_user.id)
    )
    avg_confidence = conf_result.scalar() or 0

    # Queries per day (last 7 days)
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    queries_by_day_result = await db.execute(
        select(QueryLog.created_at).where(
            QueryLog.user_id == current_user.id,
            QueryLog.created_at >= seven_days_ago
        ).order_by(QueryLog.created_at)
    )
    dates = [row[0] for row in queries_by_day_result.all()]

    # Aggregate by day
    daily_counts = {}
    for d in dates:
        day_str = d.strftime("%Y-%m-%d")
        daily_counts[day_str] = daily_counts.get(day_str, 0) + 1

    queries_over_time = [{"date": k, "queries": v} for k, v in sorted(daily_counts.items())]

    # Document types
    docs_result = await db.execute(
        select(Document.domain, func.count(Document.id))
        .where(Document.owner_id == current_user.id)
        .group_by(Document.domain)
    )
    doc_types = [{"type": row[0] or "general", "count": row[1]} for row in docs_result.all()]

    # Recent queries
    recent_result = await db.execute(
        select(QueryLog)
        .where(QueryLog.user_id == current_user.id)
        .order_by(desc(QueryLog.created_at))
        .limit(5)
    )
    recent_queries = [
        {
            "question": q.question[:80] + "..." if len(q.question) > 80 else q.question,
            "latency_ms": q.latency_ms,
            "confidence": q.confidence_score,
            "created_at": q.created_at.isoformat()
        }
        for q in recent_result.scalars().all()
    ]

    # Most queried docs
    queried_docs_result = await db.execute(
        select(QueryLog.document_id, func.count(QueryLog.id).label("count"))
        .where(QueryLog.user_id == current_user.id, QueryLog.document_id != None)
        .group_by(QueryLog.document_id)
        .order_by(desc("count"))
        .limit(5)
    )

    top_docs = []
    for doc_id, count in queried_docs_result.all():
        doc_result2 = await db.execute(select(Document).where(Document.id == doc_id))
        doc = doc_result2.scalar_one_or_none()
        if doc:
            top_docs.append({
                "id": doc.id,
                "filename": doc.original_filename,
                "query_count": count,
                "domain": doc.domain
            })

    return {
        "overview": {
            "total_documents": total_docs,
            "ready_documents": ready_docs,
            "total_queries": total_queries,
            "total_chunks": total_chunks or 0,
            "avg_latency_ms": round(avg_latency or 0, 2),
            "avg_confidence": round(avg_confidence or 0, 3),
        },
        "queries_over_time": queries_over_time,
        "document_types": doc_types,
        "recent_queries": recent_queries,
        "top_documents": top_docs
    }
