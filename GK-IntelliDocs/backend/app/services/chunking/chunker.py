import re
from typing import List, Dict, Any

def chunk_text(
    text: str,
    pages: List[Dict],
    chunk_size: int = 800,
    chunk_overlap: int = 150,
    strategy: str = "sentence"
) -> List[Dict[str, Any]]:
    """
    Smart text chunking with multiple strategies.
    Returns list of chunks with metadata.
    """
    if not text.strip():
        return []

    if strategy == "sentence":
        return sentence_aware_chunking(text, pages, chunk_size, chunk_overlap)
    elif strategy == "semantic":
        return semantic_chunking(text, pages, chunk_size, chunk_overlap)
    else:
        return recursive_chunking(text, pages, chunk_size, chunk_overlap)

def sentence_aware_chunking(
    text: str,
    pages: List[Dict],
    chunk_size: int,
    chunk_overlap: int
) -> List[Dict[str, Any]]:
    """Split text into chunks that never break mid-sentence."""
    # Split by sentences
    sentence_pattern = re.compile(r'(?<=[.!?])\s+')
    sentences = sentence_pattern.split(text)
    sentences = [s.strip() for s in sentences if s.strip()]

    chunks = []
    current_chunk = []
    current_len = 0

    for sentence in sentences:
        sentence_len = len(sentence)

        if current_len + sentence_len > chunk_size and current_chunk:
            # Save current chunk
            chunk_text = " ".join(current_chunk)
            chunks.append(create_chunk(chunk_text, len(chunks), pages))

            # Overlap: keep last few sentences
            overlap_sentences = []
            overlap_len = 0
            for s in reversed(current_chunk):
                if overlap_len + len(s) <= chunk_overlap:
                    overlap_sentences.insert(0, s)
                    overlap_len += len(s)
                else:
                    break
            current_chunk = overlap_sentences
            current_len = overlap_len

        current_chunk.append(sentence)
        current_len += sentence_len

    # Final chunk
    if current_chunk:
        chunk_text = " ".join(current_chunk)
        chunks.append(create_chunk(chunk_text, len(chunks), pages))

    return chunks

def recursive_chunking(
    text: str,
    pages: List[Dict],
    chunk_size: int,
    chunk_overlap: int
) -> List[Dict[str, Any]]:
    """Recursive character splitting."""
    separators = ["\n\n", "\n", ". ", " ", ""]
    chunks = recursive_split(text, separators, chunk_size)
    result = []
    for i, chunk in enumerate(chunks):
        if chunk.strip():
            result.append(create_chunk(chunk.strip(), i, pages))
    return result

def recursive_split(text: str, separators: List[str], chunk_size: int) -> List[str]:
    if len(text) <= chunk_size:
        return [text]
    sep = separators[0] if separators else ""
    parts = text.split(sep) if sep else [text[i:i+chunk_size] for i in range(0, len(text), chunk_size)]
    result = []
    current = ""
    for part in parts:
        if len(current) + len(sep) + len(part) <= chunk_size:
            current = (current + sep + part).strip()
        else:
            if current:
                result.append(current)
            current = part
    if current:
        result.append(current)
    return result

def semantic_chunking(
    text: str,
    pages: List[Dict],
    chunk_size: int,
    chunk_overlap: int
) -> List[Dict[str, Any]]:
    """Paragraph-based semantic chunking."""
    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
    chunks = []
    current_chunk = []
    current_len = 0

    for para in paragraphs:
        para_len = len(para)
        if current_len + para_len > chunk_size and current_chunk:
            chunk_text = "\n\n".join(current_chunk)
            chunks.append(create_chunk(chunk_text, len(chunks), pages))
            current_chunk = []
            current_len = 0

        current_chunk.append(para)
        current_len += para_len

    if current_chunk:
        chunks.append(create_chunk("\n\n".join(current_chunk), len(chunks), pages))

    return chunks

def create_chunk(text: str, index: int, pages: List[Dict]) -> Dict[str, Any]:
    """Create a chunk dict with metadata."""
    page_num = estimate_page(text, pages)
    return {
        "text": text,
        "chunk_index": index,
        "page_num": page_num,
        "char_count": len(text),
        "word_count": len(text.split()),
    }

def estimate_page(chunk_text: str, pages: List[Dict]) -> int:
    """Try to find which page this chunk belongs to."""
    if not pages:
        return 1
    snippet = chunk_text[:100].strip()
    for page in pages:
        if snippet in page.get("text", ""):
            return page["page_num"]
    return 1
