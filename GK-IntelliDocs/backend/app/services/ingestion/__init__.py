import os
from typing import Dict, Any

def parse_document(file_path: str, file_type: str) -> Dict[str, Any]:
    """Route to the appropriate parser based on file type."""
    ext = file_type.lower().strip(".")

    if ext == "pdf":
        from app.services.ingestion.pdf_parser import parse_pdf
        return parse_pdf(file_path)

    elif ext in ["docx", "doc"]:
        from app.services.ingestion.docx_parser import parse_docx
        return parse_docx(file_path)

    elif ext in ["pptx", "ppt"]:
        from app.services.ingestion.pptx_parser import parse_pptx
        return parse_pptx(file_path)

    elif ext in ["xlsx", "xls", "csv"]:
        from app.services.ingestion.excel_parser import parse_excel
        return parse_excel(file_path)

    elif ext in ["txt", "md", "markdown"]:
        return parse_text(file_path)

    else:
        return parse_text(file_path)

def parse_text(file_path: str) -> Dict[str, Any]:
    """Parse plain text files."""
    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            text = f.read()
        return {
            "text": text,
            "pages": [{"page_num": 1, "text": text, "char_count": len(text)}],
            "page_count": 1,
            "char_count": len(text),
            "metadata": {}
        }
    except Exception as e:
        return {"text": "", "pages": [], "page_count": 0, "char_count": 0, "error": str(e)}
