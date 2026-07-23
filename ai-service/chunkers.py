
import re

def chunk_python(content):

    pattern = r'def\s+\w+\(.*?\):[\s\S]*?(?=\ndef|\Z)'

    chunks = []

    for match in re.finditer(pattern, content):

        chunk = match.group()

        start_pos = match.start()
        end_pos = match.end()

        start_line = content[:start_pos].count("\n") + 1
        end_line = content[:end_pos].count("\n") + 1

        func_match = re.search(r'def\s+(\w+)', chunk)

        function_name = (
            func_match.group(1)
            if func_match
            else "Unknown"
        )

        chunks.append({
            "content": chunk,
            "function": function_name,
            "start_line": start_line,
            "end_line": end_line
        })

    if chunks:
        return chunks

    return [{
        "content": content,
        "function": "Entire File",
        "start_line": 1,
        "end_line": content.count("\n") + 1
    }]

def chunk_javascript(content):

    pattern = r'function\s+\w+\s*\([^)]*\)\s*\{[\s\S]*?\n\}'

    chunks = []

    for match in re.finditer(pattern, content):

        chunk = match.group()

        start_pos = match.start()
        end_pos = match.end()

        start_line = content[:start_pos].count("\n") + 1
        end_line = content[:end_pos].count("\n") + 1

        func_match = re.search(r'function\s+(\w+)', chunk)

        function_name = (
            func_match.group(1)
            if func_match
            else "Unknown"
        )

        chunks.append({
            "content": chunk,
            "function": function_name,
            "start_line": start_line,
            "end_line": end_line
        })

    if chunks:
        return chunks

    return [{
        "content": content,
        "function": "Entire File",
        "start_line": 1,
        "end_line": content.count("\n") + 1
    }]