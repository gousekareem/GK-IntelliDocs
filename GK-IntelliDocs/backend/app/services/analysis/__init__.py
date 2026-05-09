import re
import json
from typing import List, Dict, Any, Optional
from app.services.llm.router import route_llm

# ─────────────────────────────────────────────────────────────────────────────
# SUMMARIZER
# ─────────────────────────────────────────────────────────────────────────────

async def generate_summary(text: str, llm: Optional[str] = None) -> Dict[str, Any]:
    """Generate executive summary and key points from document text."""
    truncated = text[:8000] if len(text) > 8000 else text

    system = """You are an expert document analyst. Analyze the provided document and return a JSON response with:
{
  "summary": "2-3 paragraph executive summary",
  "key_points": ["point 1", "point 2", "point 3", "point 4", "point 5"],
  "document_type": "detected type (legal/financial/academic/technical/hr/medical/general)",
  "main_topics": ["topic1", "topic2", "topic3"]
}
Return ONLY valid JSON."""

    messages = [{"role": "user", "content": f"Analyze this document:\n\n{truncated}"}]

    try:
        response = await route_llm(messages, system, llm)
        # Clean JSON
        response = response.strip()
        if "```json" in response:
            response = response.split("```json")[1].split("```")[0].strip()
        elif "```" in response:
            response = response.split("```")[1].split("```")[0].strip()
        return json.loads(response)
    except Exception as e:
        return {
            "summary": "Summary generation failed. The document has been indexed and is ready for questions.",
            "key_points": ["Document indexed successfully"],
            "document_type": "general",
            "main_topics": []
        }

# ─────────────────────────────────────────────────────────────────────────────
# NAMED ENTITY RECOGNITION
# ─────────────────────────────────────────────────────────────────────────────

async def extract_entities(text: str, llm: Optional[str] = None) -> Dict[str, List[str]]:
    """Extract named entities from document text."""
    truncated = text[:6000] if len(text) > 6000 else text

    system = """Extract named entities from the text and return JSON:
{
  "people": ["name1", "name2"],
  "organizations": ["org1", "org2"],
  "locations": ["loc1", "loc2"],
  "dates": ["date1", "date2"],
  "amounts": ["amount1", "amount2"],
  "laws_clauses": ["clause1", "clause2"],
  "technologies": ["tech1", "tech2"]
}
Return ONLY valid JSON. Keep each list to max 10 items."""

    messages = [{"role": "user", "content": f"Extract entities from:\n\n{truncated}"}]

    try:
        response = await route_llm(messages, system, llm)
        response = response.strip()
        if "```json" in response:
            response = response.split("```json")[1].split("```")[0].strip()
        elif "```" in response:
            response = response.split("```")[1].split("```")[0].strip()
        return json.loads(response)
    except:
        return {"people": [], "organizations": [], "locations": [], "dates": [], "amounts": [], "laws_clauses": [], "technologies": []}

# ─────────────────────────────────────────────────────────────────────────────
# QUESTION GENERATOR
# ─────────────────────────────────────────────────────────────────────────────

async def generate_questions(text: str, doc_type: str = "general", llm: Optional[str] = None) -> List[str]:
    """Generate intelligent suggested questions for a document."""
    truncated = text[:5000] if len(text) > 5000 else text

    domain_hints = {
        "legal": "Focus on parties, obligations, clauses, penalties, termination conditions, dates",
        "financial": "Focus on revenue, expenses, ratios, trends, anomalies, forecasts",
        "academic": "Focus on research question, methodology, findings, contributions, limitations",
        "medical": "Focus on conditions, treatments, dosages, risks, recommendations",
        "hr": "Focus on qualifications, experience, skills, compensation, requirements",
        "technical": "Focus on architecture, components, requirements, APIs, performance",
        "general": "Focus on main topics, key facts, important details"
    }

    hint = domain_hints.get(doc_type, domain_hints["general"])

    system = f"""Generate 8 insightful questions a user should ask about this document.
{hint}
Return a JSON array: ["question1", "question2", ...]
Make questions specific to the document content. Return ONLY valid JSON."""

    messages = [{"role": "user", "content": f"Generate questions for:\n\n{truncated}"}]

    try:
        response = await route_llm(messages, system, llm)
        response = response.strip()
        if "```json" in response:
            response = response.split("```json")[1].split("```")[0].strip()
        elif "```" in response:
            response = response.split("```")[1].split("```")[0].strip()
        questions = json.loads(response)
        return questions[:8] if isinstance(questions, list) else []
    except:
        return [
            "What is the main topic of this document?",
            "What are the key conclusions or findings?",
            "Who are the main parties or stakeholders involved?",
            "What are the most important dates or deadlines mentioned?",
            "What actions or recommendations are suggested?"
        ]

# ─────────────────────────────────────────────────────────────────────────────
# KNOWLEDGE GRAPH BUILDER
# ─────────────────────────────────────────────────────────────────────────────

async def build_knowledge_graph(text: str, entities: Dict, llm: Optional[str] = None) -> Dict:
    """Build a knowledge graph from document entities and relationships."""
    truncated = text[:6000] if len(text) > 6000 else text

    system = """Extract relationships between entities and return a knowledge graph as JSON:
{
  "nodes": [
    {"id": "1", "label": "Entity Name", "type": "person|organization|location|date|amount|concept"}
  ],
  "edges": [
    {"source": "1", "target": "2", "relationship": "relationship description"}
  ]
}
Keep to max 20 nodes and 25 edges. Return ONLY valid JSON."""

    # Flatten entities for context
    entity_list = []
    for category, items in entities.items():
        for item in items[:5]:
            entity_list.append(f"{category}: {item}")

    entity_context = "\n".join(entity_list[:30])

    messages = [{"role": "user", "content": f"Entities found:\n{entity_context}\n\nDocument text:\n{truncated}"}]

    try:
        response = await route_llm(messages, system, llm)
        response = response.strip()
        if "```json" in response:
            response = response.split("```json")[1].split("```")[0].strip()
        elif "```" in response:
            response = response.split("```")[1].split("```")[0].strip()
        graph = json.loads(response)
        return graph
    except:
        # Build basic graph from entities
        nodes = []
        edges = []
        node_id = 1
        node_map = {}

        type_map = {
            "people": "person", "organizations": "organization",
            "locations": "location", "dates": "date", "amounts": "amount",
            "technologies": "concept"
        }

        for category, items in entities.items():
            for item in items[:4]:
                nid = str(node_id)
                nodes.append({"id": nid, "label": item, "type": type_map.get(category, "concept")})
                node_map[item] = nid
                node_id += 1

        return {"nodes": nodes, "edges": edges}

# ─────────────────────────────────────────────────────────────────────────────
# RAG ANSWER GENERATOR
# ─────────────────────────────────────────────────────────────────────────────

async def generate_rag_answer(
    question: str,
    context_chunks: List[Dict],
    chat_history: List[Dict] = None,
    llm: Optional[str] = None,
    doc_name: str = ""
) -> Dict[str, Any]:
    """Generate a cited answer using RAG."""
    if not context_chunks:
        return {
            "answer": "I couldn't find relevant information in the document to answer this question. Please try rephrasing your question.",
            "sources": [],
            "confidence": 0.0
        }

    # Build context
    context_parts = []
    for i, chunk in enumerate(context_chunks):
        page = chunk.get("metadata", {}).get("page_num", "?")
        context_parts.append(f"[Source {i+1} | Page {page}]\n{chunk['text']}")

    context = "\n\n---\n\n".join(context_parts)

    system = f"""You are GK IntelliDocs, an expert document analysis AI. Answer questions based ONLY on the provided document context.

Rules:
1. Base your answer ONLY on the provided context chunks
2. Cite sources using [Source N] notation inline in your answer
3. If the answer is not in the context, say "This information is not available in the document"
4. Be precise and detailed
5. For numerical data, quote exact figures from the source
6. Structure long answers with clear sections

Document: {doc_name}"""

    messages = []
    if chat_history:
        messages.extend(chat_history[-6:])  # Last 3 exchanges

    messages.append({
        "role": "user",
        "content": f"Context from document:\n\n{context}\n\n---\n\nQuestion: {question}"
    })

    answer = await route_llm(messages, system, llm)

    # Build source references
    sources = []
    for i, chunk in enumerate(context_chunks):
        meta = chunk.get("metadata", {})
        sources.append({
            "source_num": i + 1,
            "text": chunk["text"][:300] + "..." if len(chunk["text"]) > 300 else chunk["text"],
            "page_num": int(meta.get("page_num", 1)),
            "filename": meta.get("filename", doc_name),
            "score": round(chunk.get("score", 0.0), 3)
        })

    # Simple confidence score
    confidence = min(0.95, sum(c.get("score", 0) for c in context_chunks[:3]) / 3) if context_chunks else 0.0

    return {
        "answer": answer,
        "sources": sources,
        "confidence": round(confidence, 2)
    }
