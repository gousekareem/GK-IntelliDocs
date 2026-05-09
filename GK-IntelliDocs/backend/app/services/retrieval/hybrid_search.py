from typing import List, Dict, Any
from app.services.retrieval.vector_store import vector_search
from app.services.retrieval.bm25_search import bm25_search

def reciprocal_rank_fusion(
    results_lists: List[List[Dict[str, Any]]],
    k: int = 60
) -> List[Dict[str, Any]]:
    """Merge multiple ranked lists using Reciprocal Rank Fusion."""
    scores: Dict[str, float] = {}
    doc_map: Dict[str, Dict] = {}

    for results in results_lists:
        for rank, doc in enumerate(results):
            key = doc["text"][:100]  # Use text snippet as key
            if key not in doc_map:
                doc_map[key] = doc
            scores[key] = scores.get(key, 0) + 1.0 / (k + rank + 1)

    # Sort by RRF score
    sorted_keys = sorted(scores.keys(), key=lambda k: scores[k], reverse=True)
    fused = []
    for key in sorted_keys:
        doc = doc_map[key].copy()
        doc["rrf_score"] = scores[key]
        doc["score"] = scores[key]
        fused.append(doc)

    return fused

def hybrid_search(
    collection_name: str,
    query: str,
    n_results: int = 6,
    vector_weight: float = 0.7,
    bm25_weight: float = 0.3
) -> List[Dict[str, Any]]:
    """
    Hybrid search combining vector similarity and BM25 keyword search.
    Uses Reciprocal Rank Fusion for merging.
    """
    # Get results from both methods
    vector_results = vector_search(collection_name, query, n_results=n_results)
    bm25_results = bm25_search(collection_name, query, n_results=n_results)

    if not vector_results and not bm25_results:
        return []

    # If only one source has results
    if not vector_results:
        return bm25_results[:n_results]
    if not bm25_results:
        return vector_results[:n_results]

    # Combine with RRF
    fused = reciprocal_rank_fusion([vector_results, bm25_results])

    # Keep top n
    return fused[:n_results]
