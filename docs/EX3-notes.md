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

## Security
- Secrets management via `.env` (not committed).
- Default credentials (dev only): `admin`/`admin`.

