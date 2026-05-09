import chromadb
from chromadb.config import Settings as ChromaSettings
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Any, Optional
import numpy as np
from app.core.config import settings

# Global instances
_chroma_client = None
_embedding_model = None

def get_chroma_client():
    global _chroma_client
    if _chroma_client is None:
        _chroma_client = chromadb.PersistentClient(
            path=settings.CHROMA_DIR,
            settings=ChromaSettings(anonymized_telemetry=False)
        )
    return _chroma_client

def get_embedding_model():
    global _embedding_model
    if _embedding_model is None:
        _embedding_model = SentenceTransformer(settings.EMBEDDING_MODEL)
    return _embedding_model

def embed_texts(texts: List[str]) -> List[List[float]]:
    """Generate embeddings for a list of texts."""
    model = get_embedding_model()
    embeddings = model.encode(texts, show_progress_bar=False, convert_to_numpy=True)
    return embeddings.tolist()

def index_chunks(collection_name: str, chunks: List[Dict[str, Any]], doc_id: int, filename: str):
    """Index document chunks into ChromaDB."""
    client = get_chroma_client()

    # Delete existing collection if it exists
    try:
        client.delete_collection(collection_name)
    except:
        pass

    collection = client.create_collection(
        name=collection_name,
        metadata={"hnsw:space": "cosine"}
    )

    texts = [c["text"] for c in chunks]
    embeddings = embed_texts(texts)

    ids = [f"{collection_name}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [
        {
            "doc_id": str(doc_id),
            "filename": filename,
            "chunk_index": str(c["chunk_index"]),
            "page_num": str(c.get("page_num", 1)),
            "word_count": str(c.get("word_count", 0)),
        }
        for c in chunks
    ]

    # Batch insert
    batch_size = 100
    for i in range(0, len(texts), batch_size):
        collection.add(
            ids=ids[i:i+batch_size],
            embeddings=embeddings[i:i+batch_size],
            documents=texts[i:i+batch_size],
            metadatas=metadatas[i:i+batch_size]
        )

def vector_search(
    collection_name: str,
    query: str,
    n_results: int = 5
) -> List[Dict[str, Any]]:
    """Semantic vector search."""
    client = get_chroma_client()

    try:
        collection = client.get_collection(collection_name)
    except:
        return []

    query_embedding = embed_texts([query])[0]

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(n_results, collection.count()),
        include=["documents", "metadatas", "distances"]
    )

    hits = []
    if results["documents"] and results["documents"][0]:
        for doc, meta, dist in zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0]
        ):
            hits.append({
                "text": doc,
                "metadata": meta,
                "score": float(1 - dist),  # cosine distance to similarity
                "source": "vector"
            })

    return hits

def delete_collection(collection_name: str):
    """Delete a ChromaDB collection."""
    try:
        client = get_chroma_client()
        client.delete_collection(collection_name)
    except:
        pass
