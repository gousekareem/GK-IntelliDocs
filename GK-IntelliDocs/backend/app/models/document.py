from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_type = Column(String, nullable=False)
    file_size = Column(Integer, default=0)
    file_path = Column(String, nullable=False)
    status = Column(String, default="processing")  # processing, ready, failed
    page_count = Column(Integer, default=0)
    chunk_count = Column(Integer, default=0)
    char_count = Column(Integer, default=0)
    processing_time = Column(Float, default=0.0)
    domain = Column(String, default="general")
    summary = Column(Text, default="")
    key_points = Column(JSON, default=list)
    entities = Column(JSON, default=dict)
    suggested_questions = Column(JSON, default=list)
    error_message = Column(Text, default="")
    collection_name = Column(String, default="")
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    processed_at = Column(DateTime, nullable=True)

    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    workspace_id = Column(Integer, ForeignKey("workspaces.id"), nullable=True)

    owner = relationship("User", back_populates="documents")
    workspace = relationship("Workspace", back_populates="documents")
    query_logs = relationship("QueryLog", back_populates="document", cascade="all, delete-orphan")
