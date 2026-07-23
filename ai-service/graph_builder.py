import ast
import re

# =========================================================
# 1. API ROUTES (FastAPI - Python backend)
# =========================================================
def extract_api_routes_universal(code, file_path):

    routes = []

    patterns = [
        # FastAPI / Flask
        r'@app\.(get|post|put|delete)\("([^"]+)"\)',

        # Express app
        r'app\.(get|post|put|delete)\(["\'](.*?)["\']',

        # Express router
        r'router\.(get|post|put|delete)\(["\'](.*?)["\']'
    ]

    for pattern in patterns:
        matches = re.findall(pattern, code)

        for match in matches:

            if len(match) == 2:
                method, route = match
            else:
                continue

            routes.append({
                "file": file_path,
                "type": "api_route",
                "method": method,
                "route": route
            })

    return routes
# 2. PYTHON FUNCTION CALLS (AST)
# =========================================================
def extract_python_function_calls(code, file_path):
    calls = []

    try:
        tree = ast.parse(code)
    except:
        return []

    class CallVisitor(ast.NodeVisitor):
        def visit_Call(self, node):
            if hasattr(node.func, "id"):
                calls.append({
                    "file": file_path,
                    "type": "function_call",
                    "call": node.func.id
                })
            elif hasattr(node.func, "attr"):
                calls.append({
                    "file": file_path,
                    "type": "function_call",
                    "call": node.func.attr
                })

            self.generic_visit(node)

    CallVisitor().visit(tree)
    return calls


# =========================================================
# 3. JS / JSX / TS / TSX FUNCTION CALLS
# =========================================================
def extract_js_function_calls(code, file_path):
    calls = []

    # matches: functionName(...)
    pattern = r'([a-zA-Z0-9_]+)\s*\('
    matches = re.findall(pattern, code)

    ignore = {
       "if", "for", "while", "switch",

"return", "console", "function",

"querySelector", "getElementById",

"addEventListener", "fetch",

"json", "log", "round",

"gradient", "hsl", "rgb"
    }

    for m in matches:
        if m not in ignore:
            calls.append({
                "file": file_path,
                "type": "function_call",
                "call": m
            })

    return calls


# =========================================================
# 4. FRONTEND API CALLS (React / JS / TS)
# =========================================================
def extract_frontend_calls(code, file_path):
    calls = []

    patterns = [
        r'axios\.(get|post|put|delete)\(["\'](.*?)["\']',
        r'fetch\(["\'](.*?)["\']'
    ]

    for pattern in patterns:
        matches = re.findall(pattern, code)

        for match in matches:
            if isinstance(match, tuple):
                method, url = match if len(match) == 2 else ("get", match[0])
            else:
                method, url = "get", match

            calls.append({
                "file": file_path,
                "type": "frontend_call",
                "method": method,
                "url": url
            })

    return calls

IGNORE_IMPORTS = {
    "react",
    "axios",
    "numpy",
    "pandas",
    "os",
    "sys",
    "json",
    "re",
    "math",
    "typing",
    "collections",
    "datetime",
    "pathlib",
    "fastapi",
    "pydantic"
}

# =========================================================
# PYTHON IMPORTS
# =========================================================



def extract_python_imports(code, file_path):

    imports = []

    try:
        tree = ast.parse(code)
    except:
        return imports

    for node in ast.walk(tree):

        # import module
        if isinstance(node, ast.Import):

            for alias in node.names:

                module = alias.name.split(".")[0]

                if module in IGNORE_IMPORTS:
                    continue

                imports.append({
                    "file": file_path,
                    "type": "import",
                    "module": alias.name
                })

        # from module import something
        elif isinstance(node, ast.ImportFrom):

            if node.module:
                module = node.module.split(".")[0]

                if module in IGNORE_IMPORTS:
                  continue

                imports.append({
                    "file": file_path,
                    "type": "import",
                    "module": node.module
                })

    return imports


# =========================================================
# JS / JSX / TS / TSX IMPORTS
# =========================================================

def extract_js_imports(code, file_path):

    imports = []

    patterns = [

        # import React from "react"
        r'import\s+.*?\s+from\s+[\'"](.+?)[\'"]',

        # import "./App.css"
        r'import\s+[\'"](.+?)[\'"]'

    ]

    for pattern in patterns:

        matches = re.findall(pattern, code)

        for module in matches:
            
             root = module.split("/")[0].replace(".", "")

             if root in IGNORE_IMPORTS:
                 continue
             imports.append({
                "file": file_path,
                "type": "import",
                "module": module
            })

    return imports
# =========================================================
# 5. MAIN GRAPH BUILDER (UNIFIED)
# =========================================================
def build_repo_graph(files):
    graph = {
        "api_routes": [],
        "function_calls": [],
        "frontend_calls": [],
        "imports": [],
        "edges":[]
    }

    for f in files:
        path = f["path"]
        content = f["content"]

        # -------------------------
        # PYTHON FILES
        # -------------------------
        if path.endswith(".py"):
            routes = extract_api_routes_universal(content, path)

            graph["api_routes"].extend(routes)

            for route in routes:
             graph["edges"].append({
        "from": route["route"],
        "to": path,
        "type": "api_to_file"
    })

            calls = extract_python_function_calls(content, path)

            graph["function_calls"].extend(calls)

            for call in calls:
             graph["edges"].append({
        "from": path,
        "to": call["call"],
        "type": "function_call"
    })

            imports = extract_python_imports(content, path)

            graph["imports"].extend(imports)

            for imp in imports:

              graph["edges"].append({

        "from": path,

        "to": imp["module"],

        "type": "import"

    })

         

        # -------------------------
        # JAVASCRIPT / REACT / TS FILES
        # -------------------------
        elif path.endswith((".js", ".jsx", ".ts", ".tsx")):
            routes = extract_api_routes_universal(content, path)

            graph["api_routes"].extend(routes)

            for route in routes:
             graph["edges"].append({
            "from": path,
            "to": route["route"],
            "type": "api_to_file"
        })

            calls = extract_js_function_calls(content, path)

            graph["function_calls"].extend(calls)

            for call in calls:
             graph["edges"].append({
        "from": path,
        "to": call["call"],
        "type": "function_call"
    })

            frontend_calls = extract_frontend_calls(content, path)

            graph["frontend_calls"].extend(frontend_calls)

            for call in frontend_calls:
               graph["edges"].append({
        "from": path,
        "to": call["url"],
        "type": "frontend_to_api"
    })
               
            imports = extract_js_imports(content, path)

            graph["imports"].extend(imports)

            for imp in imports:

               graph["edges"].append({

        "from": path,

        "to": imp["module"],

        "type": "import"

    })

    return graph