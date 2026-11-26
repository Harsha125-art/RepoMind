# 🧠 RepoMind AI
### AI-Powered Code Repository Assistant

**Understand your codebase. Trace dependencies. Get intelligent answers.**

RepoMind AI is an AI-powered code repository assistant designed to help developers understand unfamiliar and complex codebases. Instead of manually navigating multiple files to understand how a project works, developers can ask natural-language questions and receive context-aware answers based on the repository's source code.

It combines **hybrid code search, semantic retrieval, reranking, LLM-powered question answering, and interactive repository graph visualization** to make code exploration faster and more intuitive.

---

## ✨ Key Features

### 🔍 1. Intelligent Code Search
- Ingests and processes source code from GitHub repositories.
- Splits code into meaningful chunks with file and line-level metadata.
- Uses semantic embeddings to retrieve contextually relevant code.
- Combines vector search with BM25 keyword retrieval through hybrid search.
- Uses CrossEncoder reranking to improve the relevance of retrieved results.

### 🤖 2. AI-Powered Repository Q&A
- Ask questions about your repository using natural language.
- Understand functions, components, API calls, and code relationships.
- Generates answers using retrieved repository context.
- Uses Groq-powered LLM inference for intelligent responses.
- Streams responses in real time using Server-Sent Events (SSE).

### 📊 3. Interactive Repository Graph
- Visualizes relationships between repository components.
- Displays connections between files and their dependencies.
- Helps developers understand execution flow and architecture.
- Uses an interactive graph interface powered by React Flow.

### 📂 4. Repository Management
- Clone and analyze GitHub repositories.
- Manage repositories through a centralized interface.
- Maintain user-specific repository information.
- Explore repository files and active sources.

### 💬 5. Context-Aware Source Tracking
- Displays the files used to generate an answer.
- Shows relevant function names and line ranges.
- Helps developers navigate directly to the relevant parts of a codebase.

---

## 🏗️ System Architecture

```text
                 ┌──────────────────────┐
                 │      React UI        │
                 │                      │
                 │ Chat | Graph | Files │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Node.js Backend    │
                 │                      │
                 │ Authentication      │
                 │ Repository Management│
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │    FastAPI Service    │
                 │                      │
                 │ Repository Processing│
                 │ Code Chunking        │
                 │ Hybrid Retrieval     │
                 │ Reranking            │
                 │ LLM Integration      │
                 └──────────┬───────────┘
                            │
                 ┌──────────┴───────────┐
                 ▼                      ▼
        ┌─────────────────┐    ┌─────────────────┐
        │    ChromaDB     │    │    Groq LLM     │
        │ Vector Search   │    │ Answer Generation│
        └─────────────────┘    └─────────────────┘
```

---

## ⚙️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Tailwind CSS |
| Graph Visualization | React Flow |
| Backend | Node.js, Express.js |
| AI Service | Python, FastAPI |
| Database | MongoDB, ChromaDB |
| Embeddings | Sentence Transformers, all-MiniLM-L6-v2 |
| Retrieval | Vector Search, BM25 Hybrid Search |
| Reranking | CrossEncoder |
| LLM | Groq API |
| Communication | REST APIs, Server-Sent Events (SSE) |
| Version Control | Git, GitHub |

---

## 🔬 How It Works

### Step 1: Repository Ingestion
The user provides a GitHub repository URL. RepoMind clones the repository and extracts supported source files for processing.

### Step 2: Code Processing
The extracted code is divided into meaningful chunks. File paths, function names, and line numbers are maintained as metadata to preserve code context.

### Step 3: Embedding and Indexing
Sentence Transformer embeddings are generated for code chunks and stored in ChromaDB for semantic retrieval.

### Step 4: Hybrid Retrieval
When a user asks a question:
- Vector search identifies semantically relevant code.
- BM25 retrieves keyword-based matches.
- Results are combined to improve retrieval coverage.
- CrossEncoder reranking prioritizes the most relevant chunks.

### Step 5: AI Answer Generation
The retrieved code context is passed to the Groq-powered LLM, which generates an answer grounded in the repository information.

### Step 6: Graph Visualization
Repository relationships are represented through graph data and rendered interactively using React Flow.

### Step 7: Real-Time Response
The backend streams generated responses to the frontend using Server-Sent Events, allowing users to see answers as they are generated.

---

## 📁 Project Structure

The project is organized into three main services:

```text
RepoMind-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
├── ai-service/
│   ├── main.py
│   ├── ingestion/
│   ├── retrieval/
│   ├── graph/
│   ├── embeddings/
│   └── requirements.txt
│
└── README.md
```

*Note: Adjust the folder names and file tree to match your actual GitHub repository structure.*

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js and npm
- Python 3.10+
- MongoDB
- Git
- A Groq API key

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd RepoMind-AI
```

### 2. Set Up the Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Set Up the Node.js Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

### 4. Set Up the AI Service

```bash
cd ai-service

python -m venv venv
```

Activate the environment:

**Windows**
```bash
venv\Scripts\activate
```

**Linux / macOS**
```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file:

```env
GROQ_API_KEY=your_groq_api_key
```

Start the FastAPI service:

```bash
uvicorn main:app --reload --port 8000
```

*
