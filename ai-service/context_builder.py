def build_context(results):

    context_parts = []

    for item in results:

        doc = item["doc"]
        meta = item["meta"]

        compressed = doc[:1200]

        context_parts.append(
            f"""
==========================================
File: {meta.get("path", "unknown")}
Function: {meta.get("function", "unknown")}
Lines: {meta.get("start_line", "?")} - {meta.get("end_line", "?")}
Hybrid Score: {round(item["score"], 2)}
Rerank Score: {round(item.get("rerank_score", 0), 2)}

Relevant Code:

{compressed}

==========================================
"""
        )

    return "\n".join(context_parts)