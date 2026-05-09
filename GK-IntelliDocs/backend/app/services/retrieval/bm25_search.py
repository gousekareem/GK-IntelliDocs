from rank_bm25 import BM25Okapi
from typing import List, Dict, Any
import re
import pickle
import os

# In-memory BM25 indices keyed by collection_name
_bm25_indices: Dict[str, Dict] = {}

def tokenize(text: str) -> List[str]:
    """Simple tokenizer."""
    text = text.lower()
    tokens = re.findall(r'\b[a-z0-9]+\b', text)
    return tokens

def build_bm25_index(collection_name: str, chunks: List[Dict[str, Any]]):
    """Build a BM25 index for a document's chunks."""
    texts = [c["text"] for c in chunks]
    tokenized = [tokenize(t) for t in texts]
    bm25 = BM25Okapi(tokenized)
    _bm25_indices[collection_name] = {
        "bm25": bm25,
        "texts": texts,
        "chunks": chunks
    }

def bm25_search(
    collection_name: str,
    query: str,
    n_results: int = 5
) -> List[Dict[str, Any]]:
    """BM25 keyword search."""
    if collection_name not in _bm25_indices:
        return []

    index_data = _bm25_indices[collection_name]
    bm25 = index_data["bm25"]
    texts = index_data["texts"]
    chunks = index_data["chunks"]

    query_tokens = tokenize(query)
    if not query_tokens:
        return []

    scores = bm25.get_scores(query_tokens)
    top_indices = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)[:n_results]

    hits = []
    max_score = max(scores) if max(scores) > 0 else 1
    for idx in top_indices:
        if scores[idx] > 0:
            hits.append({
                "text": texts[idx],
                "metadata": {
                    "chunk_index": str(chunks[idx].get("chunk_index", idx)),
                    "page_num": str(chunks[idx].get("page_num", 1)),
                },
                "score": float(scores[idx] / max_score),
                "source": "bm25"
            })

    return hits
