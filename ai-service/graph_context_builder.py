import json
import os

def build_graph_context(repo_name, retrieved_results):

    with open(f"{repo_name}_graph.json", "r") as f:
        graph = json.load(f)

    # Files returned after reranking
    retrieved_files = set()

    for item in retrieved_results:

        path = item["meta"]["path"]

        retrieved_files.add(path)

        # also add filename only
        retrieved_files.add(os.path.basename(path))

    lines = []
    seen = set()

    lines.append("Repository Relationships")
    lines.append("------------------------")

    for edge in graph.get("edges", []):

        source = edge.get("from") or edge.get("source")
        target = edge.get("to") or edge.get("target")
        relation = edge.get("type", "related_to")

        if not source or not target:
            continue

        source_name = os.path.basename(source)
        target_name = os.path.basename(target)

        # Keep only edges touching retrieved files
        if (
            source in retrieved_files
            or target in retrieved_files
            or source_name in retrieved_files
            or target_name in retrieved_files
        ):

            text = f"{source_name} --({relation})--> {target_name}"

            if text not in seen:
                seen.add(text)
                lines.append(text)

    if len(lines) == 2:
        lines.append("No direct repository relationships found.")

    return "\n".join(lines)