import fitz  # PyMuPDF
import os
from typing import List, Dict, Any

def parse_pdf(file_path: str) -> Dict[str, Any]:
    """Extract text and metadata from PDF files."""
    result = {
        "text": "",
        "pages": [],
        "page_count": 0,
        "char_count": 0,
        "metadata": {}
    }

    try:
        doc = fitz.open(file_path)
        result["page_count"] = len(doc)
        result["metadata"] = {
            "title": doc.metadata.get("title", ""),
            "author": doc.metadata.get("author", ""),
            "subject": doc.metadata.get("subject", ""),
        }

        all_text = []
        for page_num, page in enumerate(doc):
            text = page.get_text("text")
            if text.strip():
                all_text.append(text)
                result["pages"].append({
                    "page_num": page_num + 1,
                    "text": text,
                    "char_count": len(text)
                })

        result["text"] = "\n\n".join(all_text)
        result["char_count"] = len(result["text"])
        doc.close()

    except Exception as e:
        result["error"] = str(e)

    return result
