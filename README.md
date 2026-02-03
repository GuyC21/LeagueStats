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
- **Modern Frontend**: React-based UI with a **Live Stats Dashboard** (Win Rates, Ban Rates, Top Meta Picks).
- **Mobile Responsive**: Fully adaptive design that works seamlessly on desktop, tablet, and mobile devices.
- **Secure Access**: JWT-based authentication with **Role-Based Access Control (RBAC)** for admin actions.
- **Modular Architecture**: Service-Oriented design using Routers, Controllers, Schemas, and SQLModel.
- **Database**: SQLite for development (seeded from CSV data).
- **Orchestration**: Production-ready Docker Compose setup including Redis and Background Workers.
- **AI Integration**: "Chat with Champion" feature powered by Google Gemini (with graceful mock fallback).
- **Reliability**: Async background worker for refreshing data with idempotency checks.

## 🛠️ Tech Stack

**Backend**
- **Language**: Python 3.13+
- **Framework**: FastAPI
- **ORM**: SQLModel (SQLAlchemy + Pydantic)
- **Security**: OAuth2 with Password (JWT), Bcrypt hashing
- **AI**: Google Generative AI SDK (Gemini Flash)
- **Testing**: Pytest (Unit & Integration)

**Frontend**
- **Framework**: React + Vite
- **Styling**: Modern CSS Modules
- **State**: React Hooks (useState, useEffect)

**DevOps**
- **Containerization**: Docker & Docker Compose
- **Orchestration**: Redis (Queue/Cache) + Background Worker
- **Package Manager**: uv / pip / npm
- **Docs**: Swagger UI + Markdown Runbooks

## 📂 Project Structure

```text
LeagueStats/
├── backend/
│   ├── app/
│   │   ├── api/            # API route handlers (endpoints)
│   │   ├── core/           # Security, Config, Logging
│   │   ├── db/             # Database session & engine
│   │   ├── models/         # SQLModel database schemas
│   │   ├── schemas/        # Pydantic DTOs for validation
│   │   └── main.py         # App entrypoint
│   ├── tests/              # Pytest suite (Auth, API, Enhancements)
│   ├── Dockerfile          # Backend container config
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/                # React source (Components, Pages, API)
│   ├── Dockerfile          # Frontend container config
│   └── vite.config.js      # Build config
├── docs/                   # Detailed documentation & runbooks
├── docker-compose.yml      # Service orchestration
└── README.md               # Main entry point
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

The easiest way to run the application is using **Docker Compose**, which starts all services:

### 1. Build and Run
```bash
docker compose up --build
```

### 2. Access Services
- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Health Check**: [http://localhost:8000/api/v1/health/](http://localhost:8000/api/v1/health/)

### 3. Admin Access (For Grader)
To test protected features (Create/Edit/Delete Champion), log in via the Frontend or Swagger UI:
- **Username**: `admin@example.com`
- **Password**: `admin`

### 4. Run the Automated Demo
To verify all features (Health, Auth, Stats, AI) in one go:
```bash
docker compose exec backend python -m app.demo
```

---

## 🧪 Verification & Testing

Graders can verify specific requirements using the test suite:

**1. Security Tests (Session 11)**
Verifies JWT tokens, expiration, and role limits.
```bash
docker compose run --rm backend pytest tests/test_auth.py
```

**2. Enhancement Tests (EX3)**
Verifies the Stats Summary aggregation logic.
```bash
docker compose run --rm backend pytest tests/test_enhancement.py
```

---

## 📝 API Endpoints

Base URL: `/api/v1/champions`

| Method | Path | Description | Access |
| :--- | :--- | :--- | :--- |
| **POST** | `/login/access-token` | **(New)** Login to get JWT Token | Public |
| **GET** | `/health/` | **(EX3)** Health check for API, DB, Redis | Public |
| **GET** | `/champions/` | List all champions (supports `role` filter) | Public |
| **GET** | `/champions/{id}` | Get details of a specific champion | Public |
| **GET** | `/champions/stats/summary` | **(EX3)** Aggregated statistics (avg rates, top class/role) | Public |
| **POST** | `/champions/` | Create a new champion stats entry | **Auth Required** |
| **PUT** | `/champions/{id}` | Update an existing champion | **Auth Required** |
| **DELETE** | `/champions/{id}` | Delete a champion | **Auth Required** |
| **POST** | `/champions/reset` | Reset database to initial CSV state | **Superuser Only** |
| **POST** | `/chat/` | Chat with a Champion (AI/Mock) | Public |

---
**Note**: LeagueStats is a fan-made project and isn't endorsed by Riot Games.

---
**Note**: LeagueStats is a fan-made project and isn't endorsed by Riot Games.
