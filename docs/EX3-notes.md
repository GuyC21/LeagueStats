# EX3 Orchestration Notes

## Architecture
This project uses a microservices architecture orchestrated via Docker Compose:
- **Backend**: FastAPI (Port 8000)
- **Frontend**: React/Vite (Port 5173)
- **Redis**: Caching & Message Broker (Port 6379)
- **Worker**: Async background processor (Python)

## Running the Project
```bash
docker compose up --build
```

## Services Overview & Concepts

### Backend (API)
- **What**: The brain of the operation. It talks to the database and serves data to the frontend.
- **Health Check**: `http://localhost:8000/health` (To be implemented)
- **Docs**: `http://localhost:8000/docs`
- **Database**: SQLite (mounted at `./backend/data/database.db`)

### Redis
- **What is it?**: An ultra-fast, in-memory storage. Think of it as a shared "scratchpad" for all your services.
- **Why do we need it?**:
    1.  **Job Queue**: When the API needs to do something slow (like fetching data from Riot), it writes a "Todo" note to Redis. The Worker reads this note and does the work. This keeps the API fast for the user.
    2.  **Caching**: If we calculated the "Average Win Rate" 5 seconds ago, we save it in Redis. If another user asks, we serve it from Redis instantly instead of recalculating.
- **Verification**: `docker compose exec redis redis-cli ping`

### Worker
- **What is it?**: A background process that has no user interface. It just sits there and waits for "jobs" (tasks) to appear in Redis.
- **Why do we need it?**:
    - If a user clicks "Refresh Stats", we don't want the browser to freeze for 10 seconds.
    - instead, the API says "Ok, I queued a refresh" (fast).
    - The Worker picks up the job, talks to Riot API, calculates stats, and saves them to the DB (slow).
- **Logs**: `docker compose logs -f worker`

## Security & Authentication
- **Secrets**: Managed via `.env` (loaded by Pydantic Settings).
- **Algorithm**: HS256 JWT.
- **Default Admin User**:
    - **Email**: `admin@example.com`
    - **Password**: `admin`
- **How to Test Auth**:
    1. Go to Swagger UI (`/docs`).
    2. Click "Authorize".
    3. Enter the credentials above.
    4. Protected endpoints (lock icon) will now work.

## Async Worker (Manual Trigger)
To manually force a refresh of champion stats (bypassing the schedule):
```bash
docker compose exec worker python -m scripts.refresh
```
- **First Run**: "Refresh started... completed."
- **Second Run**: "Skipping (Idempotent)..."

## Microservice: AI Chat
- **Goal**: Provide an immersive "Roleplay" experience for users to talk to champions.
- **Implementation (Phase 4)**:
    - **Hybrid Architecture**:
        1.  **Check for Key**: The backend checks for `GEMINI_API_KEY` in `backend/.env`.
        2.  **Real AI Mode**: If found, it initializes the **Google Generative AI SDK** (`google-generativeai`) and calls the `gemini-flash-latest` model.
        3.  **Mock Fallback**: If the key is missing or the API fails, it falls back to a deterministic "Mock Engine" that returns pre-written quotes based on the champion's name and input context.
- **Setup**:
    - Users/Graders do not *need* a key to test the app (Mock works).
    - To enable Real AI, simply add the key to the environment variables.

## New Endpoints (EX3 Additions)

### Health Check (`GET /api/v1/health`)
- **Purpose**: Verify API and dependencies are operational.
- **Response**:
    ```json
    {
      "status": "healthy",
      "database": "healthy",
      "redis": "healthy",
      "version": "1.0"
    }
    ```
- **Use Case**: CI/CD pipelines, monitoring, grader verification.

### Stats Summary (`GET /api/v1/champions/stats/summary`)
- **Purpose**: Enhancement feature - Aggregated analytics across all champions.
- **Response**:
    ```json
    {
      "total_champions": 169,
      "avg_win_rate": 50.2,
      "avg_pick_rate": 8.5,
      "avg_ban_rate": 12.3,
      "top_class": "Fighter",
      "top_class_count": 45,
      "top_role": "MID",
      "top_role_count": 38
    }
    ```
- **Implementation**: Follows clean architecture (Schema → CRUD → Endpoint).

## Demo Script
To showcase the project to graders:
```bash
docker compose exec backend python -m app.demo
```
This script:
1. Verifies API health.
2. Authenticates as admin.
3. Fetches champion data.
4. Displays the Stats Summary enhancement.
5. Tests the AI Chat microservice.
6. Provides links to Swagger UI and Frontend.

