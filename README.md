# ⚡ LeagueStats.gg

A lightweight champion statistics interface for League of Legends.

## 🚀 How to Run

1.  **Prerequisites**: Docker Desktop must be installed and running.
2.  **Start Application**:
    ```bash
    docker compose up --build
    ```
    (Note: This starts both the Backend API and the Frontend Interface).

3.  **Access App**:
    - **Frontend**: Open [http://localhost:5173](http://localhost:5173) in your browser.
    - **Backend API**: Open [http://localhost:8000/docs](http://localhost:8000/docs) for Swagger UI.

---


A League of Legends champion statistics application built with **FastAPI**, **SQLModel**, and **Docker**, featuring a **React** (Vite) frontend.

Designed to demonstrate advanced software architecture patterns, including Service-Oriented Architecture (SOA), dependency injection, and containerization.

## 🚀 Features

- **RESTful API**: Fully compliant REST endpoints for CRUD operations on League of Legends champions.
- **Modern Frontend**: React-based UI for visualizing champion statistics.
- **Modular Architecture**: Separation of concerns using Routers, Controllers, Schemas (Pydantic), and Models (SQLModel).
- **Database**: SQLite for development (seeded from CSV data).
- **Containerization**: Production-ready Docker support with Docker Compose.
- **AI Integration**: "Chat with Champion" feature powered by Google Gemini (with graceful mock fallback).
- **Testing**: Comprehensive test suite.

## 🛠️ Tech Stack

**Backend**
- **Language**: Python 3.13+
- **Framework**: FastAPI
- **ORM**: SQLModel (SQLAlchemy + Pydantic)
- **AI**: Google Generative AI SDK (Gemini Flash)
- **Testing**: Pytest

**Frontend**
- **Framework**: React + Vite
- **Language**: JavaScript

**DevOps**
- **Containerization**: Docker & Docker Compose
- **Orchestration**: Redis (Queue/Cache) + Background Worker
- **Package Manager**: uv / pip / npm

## 📂 Project Structure

```text
LeagueStats/
├── backend/
│   ├── app/
│   │   ├── api/            # API route handlers and endpoints
│   │   ├── core/           # App configuration, settings, and constants
│   │   ├── db/             # Database engine and session management
│   │   ├── models/         # SQLModel database entities
│   │   ├── schemas/        # Pydantic models for data validation (DTOs)
│   │   └── main.py         # FastAPI application entrypoint
│   ├── data/               # CSV files for database seeding
│   ├── tests/              # Pytest suite for unit and integration testing
│   ├── .env.example        # Template for backend environment variables
│   ├── Dockerfile          # Backend container configuration
│   └── requirements.txt    # Python project dependencies
├── frontend/
│   ├── src/                # React components, hooks, and state management
│   ├── public/             # Static assets (images, icons)
│   ├── index.html          # Vite entry point
│   ├── package.json        # Node.js dependencies and scripts
│   ├── Dockerfile          # Frontend container configuration
│   └── vite.config.js      # Vite build configuration
├── docker-compose.yml      # Multi-container orchestration (Backend, Frontend, DB, Redis, Worker)
├── .gitignore              # Files to exclude from version control
└── README.md               # Project documentation and setup guide
```

## 🏗️ Architecture (EX3)
This project uses a microservices-inspired architecture:
- **Backend**: FastAPI app serving REST endpoints.
- **Frontend**: React SPA consuming the API.
- **Redis**: Shared message broker and cache.
- **Worker**: Background process for heavy lifting (e.g. syncing with Riot API).
- **AI Service**: Integrated LLM connector (Google Gemini) for dynamic content generation.

---

## ⚡ Getting Started (Recommended)

The easiest way to run the application is using **Docker Compose**, which starts both the backend and frontend services automatically.

### 1. Configuration (Optional)
To enable Real AI features, creaet a `.env` file in `backend/.env`:
```env
GEMINI_API_KEY=your_google_api_key_here
```
*(If skipped, the chat will function in "Mock Mode" with simulated responses).*

### 2. Build and Run
```bash
docker compose up --build
```

### 3. Access Services
- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

### Useful Commands
- **Run in background**: `docker compose up -d`
- **Stop services**: `docker compose down`

---

## 💻 Local Development

If you prefer running services individually without Docker, follow the specific instructions for your operating system.

### Prerequisites
- **Python 3.13+** (Recommended to use `uv` for management)
- **Node.js** (for Frontend)

### 🪟 Windows Setup

**1. Backend**
```powershell
cd backend

# Create virtual environment
uv venv --python 3.13

# Activate environment
.venv\Scripts\activate

# Install dependencies
uv pip install .

# Seed Database
python -m app.seed

# Run Server
uvicorn app.main:app --reload
```

**2. Frontend**
```powershell
cd frontend
npm install
npm run dev
```

### 🐧 Linux / macOS Setup

**1. Backend**
```bash
cd backend

# Create virtual environment
uv venv --python 3.13

# Activate environment
source .venv/bin/activate

# Install dependencies
uv pip install .

# Seed Database
python -m app.seed
# OR if not activated: uv run python -m app.seed

# Run Server
uvicorn app.main:app --reload
```

**2. Frontend**
```bash
cd frontend
npm install
npm run dev
```

---

## 🧪 Running Tests

You can run the full test suite either locally or inside a Docker container.

### Option A: Run in Docker (Recommended)
Matches the production environment exactly.

```bash
# Run tests inside the container
docker compose run --rm backend pytest

# Run with verbose output
docker compose run --rm backend pytest -v
```

### Option B: Run Locally
Requires the backend environment to be active (see Local Development steps).

**Windows / Linux / macOS**
```bash
# Ensure your venv is activated first!
pytest -v
```

**Linux / macOS / WSL (Recommended with `uv`)**
If you are using `uv`, you can run tests directly without manually activating the environment:
```bash
uv run pytest -v
```

---

## 📝 API Endpoints

Base URL: `/api/v1/champions`

| Method | Path | Description | Access |
| :--- | :--- | :--- | :--- |
| **POST** | `/login/access-token` | **(New)** Login to get JWT Token | Public |
| **GET** | `/champions/` | List all champions (supports `role` filter) | Public |
| **GET** | `/champions/{id}` | Get details of a specific champion | Public |
| **POST** | `/champions/` | Create a new champion stats entry | **Auth Required** |
| **PUT** | `/champions/{id}` | Update an existing champion | **Auth Required** |
| **DELETE** | `/champions/{id}` | Delete a champion | **Auth Required** |
| **POST** | `/champions/reset` | Reset database to initial CSV state | **Auth Required** |
| **POST** | `/chat/` | Chat with a Champion (AI/Mock) | Public |

---
**Note**: LeagueStats is a fan-made project and isn't endorsed by Riot Games.
