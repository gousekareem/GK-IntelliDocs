from docx import Document as DocxDocument
from typing import Dict, Any

def parse_docx(file_path: str) -> Dict[str, Any]:
    """Extract text and metadata from DOCX files."""
    result = {
        "text": "",
        "pages": [],
        "page_count": 1,
        "char_count": 0,
        "metadata": {}
    }

    try:
        doc = DocxDocument(file_path)
        paragraphs = []

        for para in doc.paragraphs:
            if para.text.strip():
                paragraphs.append(para.text)

        # Extract tables
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    paragraphs.append(row_text)

        result["text"] = "\n\n".join(paragraphs)
        result["char_count"] = len(result["text"])
        result["pages"] = [{"page_num": 1, "text": result["text"], "char_count": result["char_count"]}]
        result["page_count"] = max(1, len(paragraphs) // 30)  # Estimate pages

        # Core properties
        core_props = doc.core_properties
        result["metadata"] = {
            "author": str(core_props.author or ""),
            "title": str(core_props.title or ""),
        }

    except Exception as e:
        result["error"] = str(e)

    return result
