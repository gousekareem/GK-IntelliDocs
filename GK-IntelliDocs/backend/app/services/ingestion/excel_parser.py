import pandas as pd
from typing import Dict, Any

def parse_excel(file_path: str) -> Dict[str, Any]:
    """Extract text from Excel/CSV files."""
    result = {
        "text": "",
        "pages": [],
        "page_count": 1,
        "char_count": 0,
        "metadata": {}
    }

    try:
        if file_path.endswith(".csv"):
            df_dict = {"Sheet1": pd.read_csv(file_path)}
        else:
            df_dict = pd.read_excel(file_path, sheet_name=None)

        all_text = []
        result["page_count"] = len(df_dict)

        for sheet_name, df in df_dict.items():
            df = df.fillna("")
            sheet_text = f"[Sheet: {sheet_name}]\n"
            sheet_text += df.to_string(index=False)
            all_text.append(sheet_text)
            result["pages"].append({
                "page_num": len(result["pages"]) + 1,
                "text": sheet_text,
                "char_count": len(sheet_text)
            })
            result["metadata"][sheet_name] = {
                "rows": len(df),
                "columns": list(df.columns.astype(str))
            }

        result["text"] = "\n\n".join(all_text)
        result["char_count"] = len(result["text"])

    except Exception as e:
        result["error"] = str(e)

    return result
