# LeagueStats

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
│   │   ├── core/           # Configuration
│   │   ├── crud/           # Database Logic
│   │   ├── db/             # Database Connection
│   │   ├── models/         # Database Table Definitions
│   │   ├── schemas/        # Pydantic DTOs
│   │   ├── main.py         # App Entrypoint
│   │   └── seed.py         # Database Seeding Script
│   ├── data/               # Data storage
│   ├── tests/              # Test Suite
│   └── Dockerfile
├── frontend/
│   ├── src/                # React Source Code
│   ├── public/             # Static Assets
│   └── Dockerfile
├── docker-compose.yml      # Orchestration
└── README.md
```

## ⚡ Getting Started (Recommended)

The easiest way to run the application is using **Docker Compose**, which starts both the backend and frontend services.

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

If you prefer running services individually without Docker:

### Backend
1. Navigate to `backend/`
2. Install dependencies (using `uv` or `pip`):
   ```bash
   uv sync  # or pip install -r requirements.txt if available
   ```
3. Run the server:
   ```bash
   uv run uvicorn app.main:app --reload
   ```

### Frontend
1. Navigate to `frontend/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start dev server:
   ```bash
   npm run dev
   ```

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
