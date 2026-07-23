from fastapi import FastAPI
from git import Repo
import os 
from langchain_text_splitters import RecursiveCharacterTextSplitter
app= FastAPI()
import chromadb
from sentence_transformers import SentenceTransformer
from groq import Groq
from rank_bm25 import BM25Okapi
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
from context_builder import build_context
from file_ranking import score_file
from chunkers import chunk_javascript, chunk_python
import re
from sentence_transformers import CrossEncoder
from fastapi import APIRouter
from graph_builder import build_repo_graph
from sklearn.metrics.pairwise import cosine_similarity
import json 
import uuid
from graph_context_builder import build_graph_context
from fastapi.responses import StreamingResponse
from pymongo import MongoClient
import requests
from fastapi import Request
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

mongo_client = MongoClient(MONGO_URI)
db = mongo_client["repomind"]

groq_client = Groq(api_key=GROQ_API_KEY)

model = SentenceTransformer(
    "all-MiniLM-L6-v2"
)
app = FastAPI()

origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# vector seach with cosine similarity and best match 25 algo and file search ranking 
def hybrid_search(query, repo_name):

    query_embedding = model.encode(query).tolist()

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=20,
        where={"repo": repo_name},
        include=["documents", "metadatas", "embeddings"]
    )
    

    docs = results["documents"][0]
    metas = results["metadatas"][0]

    print("Docs Found:", len(docs))

    if len(docs) == 0:
        return []

   
    tokenized_docs = [doc.split() for doc in docs]

    bm25 = BM25Okapi(tokenized_docs)

    bm25_scores = bm25.get_scores(query.split())

   
    doc_embeddings = results["embeddings"][0]

    vector_scores = cosine_similarity([query_embedding],doc_embeddings)[0]
    combined = []

    for i in range(len(docs)):

        file_score = score_file(metas[i]["path"])

        final_score = (
            0.6 * vector_scores[i] +
            0.4 * bm25_scores[i] +
            0.2 * file_score
        )

        combined.append({
            "doc": docs[i],
            "meta": metas[i],
            "score": final_score,
            "bm25": bm25_scores[i],
            "vector": vector_scores[i],
            "file_score": file_score
        })

    combined.sort(
        key=lambda x: x["score"],
        reverse=True
    )

    print("\nTop Results:")

    for item in combined[:5]:
        print(
            item["meta"]["path"],
            "| Function:",
            item["meta"].get("function", "unknown"),
            "| Score:",
            round(item["score"], 2)
        )

    return combined[:5]

# Cross Encoder 
reranker = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L-6-v2"
)

def rerank_results(query, results):

    pairs = []

    for item in results:
        pairs.append(
            [query, item["doc"]]
        )

    scores = reranker.predict(pairs)

    for i in range(len(results)):
        results[i]["rerank_score"] = float(scores[i])

    results.sort(
        key=lambda x: x["rerank_score"],
        reverse=True
    )

    return results[:5]
  


def stream_llm(prompt):

    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role":"user",
                "content":prompt
            }
        ],
        stream=True
    )

    for chunk in response:

        delta = chunk.choices[0].delta.content

        if delta:
            yield delta

REPO_FOLDER = "repos"
chroma_client = chromadb.PersistentClient(
    path="./chroma_db"
)

collection = chroma_client.get_or_create_collection(
    name="repo_chunks"
)


def get_repo_files(repo_path):
    files = []

    ignore_dirs = {
        ".git",
        "node_modules",
        "__pycache__",
        "venv",
        ".next",
        "dist",
        "build",
        ".idea",
        ".vscode"
    }

    ignore_extensions = {
        ".css",
        ".scss",
        ".sass",
        ".png",
        ".jpg",
        ".jpeg",
        ".gif",
        ".svg",
        ".ico",
        ".map",
        ".lock",
        ".woff",
        ".woff2",
        ".ttf",
        ".eot"
    }

    ignore_files = {
        "package-lock.json",
        "yarn.lock",
        "pnpm-lock.yaml",
        ".DS_Store"
    }

    for root, dirs, filenames in os.walk(repo_path):

        # Skip unwanted directories
        dirs[:] = [d for d in dirs if d not in ignore_dirs]

        for file in filenames:

            # Skip unwanted filenames
            if file in ignore_files:
                continue

            # Skip unwanted extensions
            ext = os.path.splitext(file)[1].lower()
            if ext in ignore_extensions:
                continue

            file_path = os.path.join(root, file)
            files.append(file_path)

    return files

def get_total_lines(files):
    lines=0
    for f in files:
        try:
          with open(f,"r",encoding="utf-8") as file:
           lines+=len(file.readlines())    
        except Exception:
           pass
    return lines  

def get_rep_content(files):
    documents=[]
    for file_path in files:
        try:
          with open(file_path,"r",encoding="utf-8") as f:
           content = f.read()
           documents.append({
              "path":file_path,
              "content":content
           })  
        except Exception:
           pass
    return documents


# function chuncking

def create_chunks(documents):

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )

    chunks = []

    for doc in documents:

        content = doc["content"]
        path = doc["path"]

        # -------------------------
        # Python
        # -------------------------
        if path.endswith(".py"):

            split_chunks = chunk_python(content)

            if len(split_chunks) == 0:
                fallback = splitter.split_text(content)

                split_chunks = [
                    {
                        "content": c,
                        "function": "Entire File",
                        "start_line": 1,
                        "end_line": content.count("\n") + 1
                    }
                    for c in fallback
                ]

        # -------------------------
        # JavaScript / React
        # -------------------------
        elif path.endswith((".js", ".jsx", ".ts", ".tsx")):

            split_chunks = chunk_javascript(content)

            if len(split_chunks) == 0:
                fallback = splitter.split_text(content)

                split_chunks = [
                    {
                        "content": c,
                        "function": "Entire File",
                        "start_line": 1,
                        "end_line": content.count("\n") + 1
                    }
                    for c in fallback
                ]

        # -------------------------
        # Other files
        # -------------------------
        else:

            fallback = splitter.split_text(content)

            split_chunks = [
                {
                    "content": c,
                    "function": "Entire File",
                    "start_line": 1,
                    "end_line": content.count("\n") + 1
                }
                for c in fallback
            ]

        # -------------------------
        # Store chunks
        # -------------------------
        for chunk in split_chunks:

            chunks.append({
                "path": path,
                "content": chunk["content"],
                "function": chunk["function"],
                "start_line": chunk["start_line"],
                "end_line": chunk["end_line"]
            })

    return chunks

def store_chunks(chunks,repo_name):
   for i,chunk in enumerate(chunks):
      embedding = model.encode(chunk["content"]).tolist()
      
      collection.add(
            ids=[f"{repo_name}_{i}"],
            embeddings=[embedding],
            documents=[chunk["content"]],
            metadatas=[
                {
                    "path": chunk["path"],
                    "repo":repo_name,
                    "function": chunk["function"],
                    "start_line": chunk["start_line"],
                    "end_line": chunk["end_line"]

                }
            ])
      print("collection data")
      print(collection.get(ids=[f"{repo_name}_{i}"])["metadatas"])
def ask_llm(prompt):

    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response.choices[0].message.content
# Fast API

@app.get("/")
def home():
    return {"message" : "RepoMind AI is running"}

@app.get("/debug/collection")
def debug_collection():
    data = collection.get()

    return {
        "ids": data["ids"],
        "metadatas": data["metadatas"],
        "documents_sample": data["documents"][:3],
        "count": len(data["ids"])
    }     

@app.post("/clone")
def clone_repo(repo_url:str,request: Request):
    repo_name = repo_url.split('/')[-1]
    repo_path = os.path.join(REPO_FOLDER,repo_name)

    if not os.path.exists(repo_path):
       Repo.clone_from(repo_url,repo_path)

    files = get_repo_files(repo_path)
    documents=get_rep_content(files)
    chunks = create_chunks(documents)
    store_chunks(chunks,repo_name)
    graph = build_repo_graph(documents) 
    graph_file = os.path.join(repo_path, "repo_graph.json")

    with open(graph_file, "w", encoding="utf-8") as f:
     json.dump(graph, f, indent=2)

   

    


   

    return {
        
        "repo":repo_name,
        "total_lines": get_total_lines(files),
        "documents_loaded":len(documents),
        "chunks_created": len(chunks),
        "stored_in_vector_db": True
    }





print("Total Chunks:", collection.count())


import json
import re

def extract_balanced_json(text: str):
    """
    Scans the entire text for any valid JSON object block containing graph edges.
    This guarantees extraction even if the LLM forgets the $$GRAPH_DATA$$ delimiter,
    uses non-standard wrapping, or appends random trailing markdown or text paths.
    """
    # Find all opening braces
    starts = [m.start() for m in re.finditer(r'\{', text)]
    for start in starts:
        brace_count = 0
        for i in range(start, len(text)):
            if text[i] == '{':
                brace_count += 1
            elif text[i] == '}':
                brace_count -= 1
                if brace_count == 0:
                    candidate = text[start:i+1]
                    try:
                        parsed = json.loads(candidate)
                        # Check if it has our graph structure
                        if isinstance(parsed, dict) and "edges" in parsed:
                            return parsed.get("edges", [])
                        elif isinstance(parsed, list):
                            return parsed
                    except Exception:
                        continue
    return None

def clean_markdown_stream(text: str) -> str:
    """
    Safely strips any raw trailing JSON, code blocks, or raw path dumps
    from the user's visible markdown output so the chat window remains pristine.
    """
    # Strip everything after the $$GRAPH_DATA$$ marker if present
    if "$$GRAPH_DATA$$" in text:
        text = text.split("$$GRAPH_DATA$$")[0]
        
    # Strip trailing raw path dumps (e.g. repos\AI-Powered-Career-Assistant...)
    text = re.split(r'(?i)repos[\\/][a-zA-Z0-9_\-\.]+\.git', text)[0]
    
    # Strip any dangling open markdown blocks or JSON indicators
    text = re.split(r'```json', text)[0]
    
    return text.strip()


def generate_chat_response(prompt, retrieved):
    """
    Streams:
    1. Sources
    2. Markdown answer
    3. Graph
    4. Done

    Never crashes the SSE connection.
    """

    try:
        from app import stream_llm
    except ImportError:

        def stream_llm(prompt):
            yield "Unable to import stream_llm."


    # -----------------------------
    # Build Sources
    # -----------------------------

    sources = []

    for item in retrieved:

        sources.append({

            "file": item["meta"]["path"],
            "function": item["meta"].get("function", "unknown"),
            "start_line": item["meta"].get("start_line"),
            "end_line": item["meta"].get("end_line"),
            "hybrid_score": round(item["score"], 2),
            "rerank_score": round(item.get("rerank_score", 0), 2)

        })

    yield f"data: {json.dumps({'type':'sources','sources':sources})}\n\n"


    # -----------------------------
    # Prompt Debug
    # -----------------------------

    print("\n" + "="*80)
    print("PROMPT LENGTH:", len(prompt))
    print("="*80 + "\n")


    full_text = ""

    markdown_sent_length = 0

    delimiter = "$$GRAPH_DATA$$"

    graph_started = False


    # -----------------------------
    # Stream LLM
    # -----------------------------

    try:

        for token in stream_llm(prompt):
            print(type(token))
            print(repr(token))
            

            if token is None:
                continue

            full_text += token

            # -------------------------
            # Delimiter found
            # -------------------------

            if not graph_started and delimiter in full_text:

                graph_started = True

                markdown = full_text.split(delimiter)[0]

                markdown = clean_markdown_stream(markdown)

                pending = markdown[markdown_sent_length:]

                if pending:

                    yield f"data: {json.dumps({'type':'token','content':pending})}\n\n"

                    markdown_sent_length = len(markdown)

                continue

            # -------------------------
            # Still markdown
            # -------------------------

            if not graph_started:

                markdown = clean_markdown_stream(full_text)

                pending = markdown[markdown_sent_length:]

                if pending:

                    yield f"data: {json.dumps({'type':'token','content':pending})}\n\n"

                    markdown_sent_length = len(markdown)


    except Exception as e:

        print("\n" + "="*80)
        print("LLM STREAM FAILED")
        print(e)
        print("="*80 + "\n")

        yield f"data: {json.dumps({'type':'token','content':f'\\n\\n❌ {str(e)}'})}\n\n"

        yield f"data: {json.dumps({'type':'graph','edges':[]})}\n\n"

        yield f"data: {json.dumps({'type':'done'})}\n\n"

        return


    # -----------------------------
    # Parse Graph JSON
    # -----------------------------

    edges = []

    if "$$GRAPH_DATA$$" in full_text:

     graph_text = full_text.split("$$GRAPH_DATA$$", 1)[1]

     edges = extract_balanced_json(graph_text)
     print("========== EDGES ==========")
     print(type(edges))
     print(edges)
     print("===========================")

    if not edges:

        path_matches = re.findall(

            r'(?i)(repos[\\/][^\s\n]+)\s*\n+\s*([a-zA-Z0-9_]+)',

            full_text

        )

        if path_matches:

            edges = []

            for i in range(len(path_matches)-1):

                src_path, src_fn = path_matches[i]

                tgt_path, tgt_fn = path_matches[i+1]

                edges.append({

                    "source": src_path.split("\\")[-1].split("/")[-1],

                    "target": tgt_path.split("\\")[-1].split("/")[-1],

                    "label": f"Calls {tgt_fn}"

                })


    # -----------------------------
    # Normalize Graph
    # -----------------------------

    normalized_edges = []

    seen = set()

    if edges:

       for edge in edges:

            if not isinstance(edge, dict):
              continue

            if "source" not in edge and "from" not in edge:
              continue

            if "target" not in edge and "to" not in edge:
              continue

            src = edge.get("source") or edge.get("from")
            tgt = edge.get("target") or edge.get("to")

            lbl = edge.get("label") or edge.get("type") or "dependency"

            if not src or not tgt:
                continue

            src = src.replace("\\", "/").split("/")[-1]

            tgt = tgt.replace("\\", "/").split("/")[-1]

            key = (src, tgt, lbl)

            if key in seen:
                continue

            seen.add(key)

            normalized_edges.append({

                "id": f"{src}-{tgt}",

                "source": src,

                "target": tgt,

                "label": lbl

            })


    yield f"data: {json.dumps({'type':'graph','edges':normalized_edges})}\n\n"

    yield f"data: {json.dumps({'type':'done'})}\n\n"


class ChatRequest(BaseModel):
    repo_name: str
    question: str

    repo_summary: str = ""
    memory_summary: str = ""
    recent_messages: list = []

@app.post("/chat")
def chat(data:ChatRequest):
   repo_name = data.repo_name.split('/')[-1] if '/' in data.repo_name else data.repo_name
   retrieved = hybrid_search(data.question, repo_name)
   

   retrieved = rerank_results(
    data.question,
    retrieved
)
   for item in retrieved:
    print(
        item["meta"]["path"],
        item["rerank_score"]
    )

   context = build_context(retrieved)
   try:
     graph_context = build_graph_context(repo_name, retrieved)
   except Exception:
    graph_context = ""

   conversation = ""

   print("RECENT MESSAGES")
   print(data.recent_messages)

   for msg in data.recent_messages:
   
    conversation += (
        f"{msg['role'].capitalize()}: "
        f"{msg['content']}\n"
    )

   print("=" * 80)
   print("Repo Summary:", len(data.repo_summary))
   print("Memory Summary:", len(data.memory_summary))
   print("Recent Messages:", len(conversation))
   print("Graph Context:", len(graph_context))
   print("Retrieved Context:", len(context))
   print("=" * 80)

   prompt = f"""
You are RepoMind AI.

You are an expert software architect.

Answer repository questions accurately.

Use ALL available context.

==================================================

Repository Summary

{data.repo_summary}

==================================================

Conversation Memory

{data.memory_summary}

==================================================

Recent Conversation

{conversation}

==================================================

Repository Graph

{graph_context}

==================================================

Retrieved Code

{context}

==================================================

Current Question

{data.question}

==================================================

Instructions

- Prefer retrieved code over memory.
- Use repository summary only for high-level understanding.
- Use conversation memory to avoid repeating explanations.
- Never invent filenames.
- Never invent functions.
- Mention files only if they exist.
- Keep the answer concise.

==================================================

After the answer output EXACTLY

$$GRAPH_DATA$$

followed by valid JSON.

Example

$$GRAPH_DATA$$

{{
    "edges":[
        {{
            "source":"Login.jsx",
            "target":"AuthController",
            "label":"Calls login API"
        }}
    ]
}}

Do not output anything after the JSON.
"""
   
   return StreamingResponse(
    generate_chat_response(prompt, retrieved),
    media_type="text/event-stream"
)

def update_memory_summary(old_summary, question, answer):

    prompt = f"""
You maintain long-term memory for RepoMind AI.

Existing Memory:

{old_summary}

--------------------------------

New Conversation

User:
{question}

Assistant:
{answer}

--------------------------------

Update the memory.

Rules:

- Maximum 200 words.
- Remove repetition.
- Keep important architectural information.
- Keep unresolved issues.
- Keep user goals.
- Return ONLY the updated memory.
"""
    
    print("client")
    print(groq_client)
    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.2
    )

    return response.choices[0].message.content

class MemoryRequest(BaseModel):
    old_summary: str = ""
    question: str
    answer: str

@app.post("/update-memory")
def update_memory(request: MemoryRequest):

    new_summary = update_memory_summary(
        request.old_summary,
        request.question,
        request.answer
    )

    return {
        "success": True,
        "memorySummary": new_summary
    }


class RepoRequest(BaseModel):
    repo_name: str
   
@app.post('/summarize-repo')
def summarize_repo(data:RepoRequest):
    results = collection.query(
        query_texts=[
            "project overview",
            "architecture",
            "main features",
            "entry point",
            "how code works",
            "important files"
        ],
        n_results=20,
        where={"repo": data.repo_name}
    )

    docs = results["documents"][0]
    metas = results["metadatas"][0]

    print("Chunks found:", len(docs))

    if len(docs) == 0:
        return {
            "repo": data.repo_name,
            "summary": "No data found for this repository. Please ensure it is indexed properly."
        }

   
    context_parts = []

    for i in range(len(docs)):
        path = metas[i].get("path", "unknown")

        context_parts.append(f"""
         File: {path}

        Code:
        {docs[i][:1200]}
""")

    context = "\n\n".join(context_parts)

  
    prompt = f"""
You are RepoMind AI.

Analyze this software repository and explain it clearly.

Give output in this format:

1. Project Purpose
2. Main Features
3. Architecture (how data flows)
4. Important Files
5. Tech Stack (if visible)

Rules:
- Use only given code context
- Be concise but clear
- Mention file names when relevant

Repository Context:
{context}
"""

    # 4. Call LLM
    summary = ask_llm(prompt)

    # 5. Return response
    return {
        "repo": data.repo_name,
        "total_chunks": len(docs),
        "summary": summary
    }
  


chat_collection = db["chat_sessions"]
users = db["users"]









class CanvasEdge(BaseModel):
    source:str
    target:str
    label:str

class CanvasGraph(BaseModel):
    edges:list[CanvasEdge]

class DeleteRepoRequest(BaseModel):
    repo_name: str

import shutil
import stat

def remove_readonly(func, path, excinfo):
    os.chmod(path, stat.S_IWRITE)
    func(path)

@app.post("/delete-repo")
def delete_repo(data: DeleteRepoRequest):
    collection.delete(where={"repo": data.repo_name})

    repo_path = os.path.join(REPO_FOLDER, data.repo_name)

    if os.path.exists(repo_path):
        shutil.rmtree(repo_path, onexc=remove_readonly)

    graph_file = f"{data.repo_name}_graph.json"

    if os.path.exists(graph_file):
        os.remove(graph_file)

    return {
        "success": True,
        "message": "Repository deleted successfully"
    }