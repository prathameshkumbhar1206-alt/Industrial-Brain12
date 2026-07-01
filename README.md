# Industrial Brain AI - Hackathon MVP 🏭🧠

"Your Factory's Collective Intelligence"

An Enterprise AI Platform that unifies industrial documents, scattered records, and OEM manuals into a single, searchable operational brain using a Multi-Agent system powered by LangGraph, FastAPI, and Next.js.

## 🚀 Tech Stack
- **Frontend**: Next.js, React, TailwindCSS, ShadCN, Recharts, React Flow, Zustand.
- **Backend API**: FastAPI (Python), SQLAlchemy Async.
- **AI Core**: LangGraph, Langchain, PyMuPDF, OpenAI Embeddings.
- **Databases**: PostgreSQL (Relational), Neo4j (Knowledge Graph), ChromaDB (Vector DB).
- **Infrastructure**: Docker, Redis.

## 📁 Project Structure
```text
industrial-brain/
├── frontend/                 # Next.js App (Dashboard, Chat, Knowledge Graph)
├── backend/                  # FastAPI App (Auth, Users, Documents CRUD)
├── ai_service/               # Agentic Core (OCR, Embeddings, Graph extraction, Chat)
└── infrastructure/           # Docker Compose (Postgres, Neo4j, Chroma, Redis)
```

## 🛠️ How to Run Locally

### 1. Start Infrastructure
Start the required databases (PostgreSQL, Neo4j, ChromaDB, Redis) using Docker Compose.
```bash
cd infrastructure
docker-compose up -d
```

### 2. Start Backend API
```bash
cd backend
pip install -r requirements.txt
# Set your POSTGRES credentials in .env if needed
uvicorn app.main:app --reload --port 8000
```

### 3. Start AI Service
```bash
cd ai_service
pip install -r requirements.txt
# Set your OPENAI_API_KEY in .env
uvicorn main:app --reload --port 8001
```

### 4. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

The Enterprise Dashboard will be accessible at `http://localhost:3000`.

## ✨ Hackathon Highlights
- **Premium UI/UX**: Glassmorphic, responsive dark theme tailored for modern enterprise users.
- **Agentic AI**: Specialized agents handle specific tasks like OCR, metadata extraction, graph generation, and RAG search.
- **Knowledge Graph**: Real-time visualization of relationships between physical assets, failures, and documents.
- **Predictive Analytics**: AI-driven maintenance intelligence forecasting equipment failure based on historical patterns.
