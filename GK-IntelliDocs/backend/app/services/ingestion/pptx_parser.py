from pptx import Presentation
from typing import Dict, Any

def parse_pptx(file_path: str) -> Dict[str, Any]:
    """Extract text from PowerPoint presentations."""
    result = {
        "text": "",
        "pages": [],
        "page_count": 0,
        "char_count": 0,
        "metadata": {}
    }

    try:
        prs = Presentation(file_path)
        slides_text = []

        for slide_num, slide in enumerate(prs.slides):
            slide_content = []
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text.strip():
                    slide_content.append(shape.text.strip())

            slide_text = "\n".join(slide_content)
            if slide_text:
                slides_text.append(f"[Slide {slide_num + 1}]\n{slide_text}")
                result["pages"].append({
                    "page_num": slide_num + 1,
                    "text": slide_text,
                    "char_count": len(slide_text)
                })

        result["text"] = "\n\n".join(slides_text)
        result["char_count"] = len(result["text"])
        result["page_count"] = len(prs.slides)

    except Exception as e:
        result["error"] = str(e)

    return result
