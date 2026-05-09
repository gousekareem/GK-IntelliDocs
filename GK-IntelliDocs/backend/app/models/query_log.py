from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class QueryLog(Base):
    __tablename__ = "query_logs"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, default="")
    sources = Column(JSON, default=list)
    llm_used = Column(String, default="")
    tokens_used = Column(Integer, default=0)
    latency_ms = Column(Float, default=0.0)
    confidence_score = Column(Float, default=0.0)
    feedback = Column(Integer, nullable=True)  # 1 = thumbs up, -1 = thumbs down
    created_at = Column(DateTime, default=datetime.utcnow)
    session_id = Column(String, default="")

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=True)

    user = relationship("User", back_populates="query_logs")
    document = relationship("Document", back_populates="query_logs")
