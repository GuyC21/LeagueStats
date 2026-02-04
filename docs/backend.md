# ⚡ LeagueStats - Backend API

The core microservice for **LeagueStats.gg**, built with **FastAPI**. It handles data persistence, authentication, business logic, and background processing orchestration.

## 🏗️ Architecture

This service operates as part of a microservices cluster:
- **API**: FastAPI (Port 8000) - Serves REST endpoints.
- **Worker**: Python Background Worker - Handles heavy data fetching (Riot API) and processing.
- **Broker**: Redis (Port 6379) - Message queue for async tasks and caching layer.
- **Database**: SQLite - Persistent storage for champion data and user accounts.
- **AI Service**: Google Gemini integration for dynamic roleplay chat.

## 🚀 Tech Stack

- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Language**: Python 3.13+
- **Database**: SQLite + [SQLModel](https://sqlmodel.tiangolo.com/)
- **Security**: OAuth2 with Password Flow (JWT) + Bcrypt
- **Testing**: Pytest
- **AI**: Google Generative AI SDK (`google-generativeai`)

## 🛠️ Getting Started

### Prerequisites
- Docker & Docker Compose
- Or Python 3.13+ for local dev

### Running with Docker (Recommended)

The easiest way to run the entire backend stack (API + Redis + Worker):

```bash
docker compose up --build
```

The API will be available at [http://localhost:8000](http://localhost:8000).

### Local Development

1. **Install Dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Run the API**:
   ```bash
   fastapi dev app/main.py
   ```

3. **Run the Worker**:
   ```bash
   python -m app.worker
   ```

## 🔐 Authentication

The API uses **OAuth2 with JWT tokens**.

- **Default Admin**: `admin@example.com` / `admin`
- **Token URL**: `/api/v1/login/access-token`
- **Protected Routes**: Requires `Authorization: Bearer <token>` header.

## 🔌 API Endpoints

Full interactive documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).

### Core
- `GET /api/v1/health` - **Health Check**: Verifies Database and Redis connectivity.
- `GET /api/v1/champions` - List all champions (supports filtering).
- `GET /api/v1/champions/{id}` - Get specific champion details.

### Analytics (Enhancement)
- `GET /api/v1/champions/stats/summary` - Aggregated stats (Avg Win Rate, Top Class, etc.).

### AI Chat
- `POST /api/v1/chat/` - Context-aware chat with champion personas (Uses Gemini Flash).

### Management (Admin Only)
- `POST /api/v1/champions/` - Create champion.
- `PUT /api/v1/champions/{id}` - Update champion.
- `DELETE /api/v1/champions/{id}` - Delete champion.
- `POST /api/v1/reset` - Reset database to initial seed.

## 🧪 Testing

Run the test suite to verify security and logic:

```bash
# Run all tests
pytest

# Run specific suites
pytest tests/test_auth.py       # Security & Auth
pytest tests/test_enhancement.py # Stats Aggregation
```

## 🤖 Demo Script

To run a full system verification demo:

```bash
python -m app.demo
```
