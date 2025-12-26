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
- **Testing**: Comprehensive test suite.

## 🛠️ Tech Stack

**Backend**
- **Language**: Python 3.13+
- **Framework**: FastAPI
- **ORM**: SQLModel (SQLAlchemy + Pydantic)
- **Testing**: Pytest

**Frontend**
- **Framework**: React + Vite
- **Language**: JavaScript

**DevOps**
- **Containerization**: Docker & Docker Compose
- **Package Manager**: uv / pip / npm

## 📂 Project Structure

```text
LeagueStats/
├── backend/
│   ├── app/
│   │   ├── api/            # API Route Handlers
│   │   ├── core/           # Configuration & Settings
│   │   ├── models/         # SQLModel Database Models
│   │   ├── schemas/        # Pydantic Schemas (DTOs)
│   │   ├── services/       # Business Logic Layer
│   │   ├── main.py         # Application Entrypoint
│   │   └── database.py     # Database Connection Logic
│   ├── tests/              # Pytest Suite
│   ├── requirements.txt    # Python Dependencies
│   └── Dockerfile          # Backend Container Config
├── frontend/
│   ├── src/                # React Components & Logic
│   ├── public/             # Static Assets
│   ├── package.json        # Node Dependencies
│   └── Dockerfile          # Frontend Container Config
├── docker-compose.yml      # Multi-container Orchestration
└── README.md               # Project Documentation
```

## ⚡ Getting Started (Recommended)

The easiest way to run the application is using **Docker Compose**, which starts both the backend and frontend services automatically.

### 1. Build and Run
```bash
docker compose up --build
```

### 2. Access Services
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
pytest

# Verbose
pytest -v
```

---

## 📝 API Endpoints

Base URL: `/api/v1/champions`

| Method | Path | Description |
| :--- | :--- | :--- |
| **GET** | `/` | List all champions (supports `role` filter) |
| **GET** | `/{id}` | Get details of a specific champion |
| **POST** | `/` | Create a new champion stats entry |
| **PUT** | `/{id}` | Update an existing champion |
| **DELETE** | `/{id}` | Delete a champion |
| **POST** | `/reset` | Reset database to initial CSV state |

---
**Note**: LeagueStats is a fan-made project and isn't endorsed by Riot Games.
