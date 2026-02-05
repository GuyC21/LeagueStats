# ⚡ LeagueStats.gg - Full Application Walkthrough

## 📖 Project Overview
LeagueStats.gg is a robust microservices-based application for analyzing League of Legends champion statistics. It demonstrates advanced Full-Stack architecture by combining a high-performance **FastAPI** backend, a responsive **React** frontend, distributed task processing with **Redis**, and AI-powered interaction.

### 🌟 Key Features
- **Champion Database**: Create, Read, Update, and Delete (CRUD) champion stats.
- **Analytics Dashboard**: Real-time aggregated statistics (Win Rate, Ban Rate, Meta Trends).
- **Security**: JWT-based Authentication with Role-Based Access Control (RBAC).
- **AI Integration**: "Chat with a Champion" powered by Google Gemini (or Mock AI).
- **Resilience**: Asynchronous background workers and idempotent storage patterns.
- **Containerization**: Fully orchestrated via Docker Compose.

---

## 🏗️ Architecture Stack
| Service | Technology | Port | Description |
| :--- | :--- | :--- | :--- |
| **Backend** | Python 3.13, FastAPI, SQLModel | `8000` | REST API, Business Logic, Auth |
| **Frontend** | React, Vite | `5173` | User Interface, Stats Visualization |
| **Database** | SQLite (Production-ready: PostgreSQL) | - | Persistent relational storage |
| **Broker** | Redis | `6379` | Message broker, Caching, Locking |
| **Worker** | Python AsyncIO | - | Background task processing (Refresh logic) |

---

## 🚀 Getting Started

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Running)

### 1️⃣ Launch Application
The entire stack is orchestrated to run with a single command:
```bash
docker compose up --build
```
> **Note**: This starts all 4 services (Backend, Frontend, Redis, Worker).

### 2️⃣ Access Points
| Interface | URL | Use Case |
| :--- | :--- | :--- |
| **Frontend** | [http://localhost:5173](http://localhost:5173) | Main User Experience |
| **API Docs** | [http://localhost:8000/docs](http://localhost:8000/docs) | Swagger UI for testing API |
| **Health** | [http://localhost:8000/api/v1/health/](http://localhost:8000/api/v1/health/) | JSON status report |

---

## 🎮 Feature Walkthrough

### 1. Dashboard & Statistics
*Navigate to [http://localhost:5173](http://localhost:5173)*
- **Top Stats Cards**: View aggregated metrics like "Avg Win Rate", "Avg Ban Rate", and "Top Class".
  - *Tech Note*: Powered by the optimized `/api/v1/champions/stats/summary` endpoint.
- **Champion Table**: detailed list of all champions with sorting and filtering by Role (Top, Jungle, Mid, etc.).

### 2. Authentication (Admin Access)
Certain actions (Create/Edit/Delete) are protected.
1. Click **"Login"** in the top right.
2. Credentials:
   - **Username**: `admin@example.com`
   - **Password**: `admin`
3. Once logged in, you will see **"Edit"** and **"Delete"** icons appear in the table rows, and the **"+ Add Champion"** button becomes active.
4. **Note**: For non-admin users, the "Management" panel is completely hidden, and the Statistics card automatically expands to fill the space for a better viewing experience.

### 3. "Chat with Champion" (Microservice)
*Scroll to the bottom of the Home Page*
- Type a message to any champion (e.g., "Jinx").
- The system routes this to the AI Service (Gemini Wrapper).
- **Mock Mode**: If no API key is set, it gracefully falls back to simulated responses.

### 4. Background Workers
- The `worker` service runs asynchronously.
- It handles tasks like `refresh.py` which uses Redis locks to ensure idempotent data updates (simulating fetching fresh stats from Riot API).

---

## 🧪 Verification & Testing

### Options for Graders / Developers

#### A. Automated Demo Script (Fastest)
Runs a script inside the container to verify every system component automatically.
```bash
docker compose exec backend python -m app.demo
```
**Checks performed:**
- ✅ API Health
- ✅ Login/Auth Flow
- ✅ data Retrieval
- ✅ New Stats Enhancement
- ✅ AI Chat Service

#### B. Running the Test Suite
Run the comprehensive Pytest suite (Security, API, Logic) inside the isolated container.
```bash
docker compose run --rm backend pytest
```
*Specific focus on new features:*
```bash
# Verify Security (Auth, Roles)
docker compose run --rm backend pytest tests/test_auth.py -v

# Verify Stats Enhancement
docker compose run --rm backend pytest tests/test_enhancement.py -v
```

---

## 🛠️ Troubleshooting

- **"API Connection Failed"**: Ensure Docker is running and ports `8000`/`5173` are free.
- **"Database Locked"**: Rare with SQLite in containers; restart container via `docker compose restart backend`.
- **Frontend not updating**: Try a hard refresh (`Ctrl/Cmd + Shift + R`) to clear Vite cache.
