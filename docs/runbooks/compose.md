# Docker Compose Runbook

This guide contains the common operational commands for managing the **LeagueStats** application in Docker.

## 🏁 Starting the Application
To start the entire stack (Backend, Frontend, Redis, Worker):

```bash
# Start and build images (Recommended)
docker compose up --build

# Start in background (Detached mode)
docker compose up -d
```

## 🛑 Stopping the Application
To stop all services and remove containers (preserves data volumes):
```bash
docker compose down
```

To stop and **delete data volumes** (Fresh Start):
```bash
docker compose down -v
```

## 📜 Viewing Logs
To see the logs for all services:
```bash
docker compose logs -f
```

To see logs for a **specific service**:
```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f worker
```

## 🛠️ Common Tasks

### 1. Reset Database
If you need to wipe the database and re-seed from the CSV files:
1. Login to the Frontend (`admin@example.com` / `admin`).
2. Go to the Dashboard.
3. Click **"Reset Database"** in the top right.

### 2. Manual Worker Trigger (Refresh Stats)
To force the background worker to run immediately:
```bash
docker compose exec worker python -m scripts.refresh
```

### 3. Run Tests
To run the full test suite inside the Docker container:
```bash
docker compose run --rm backend pytest
```

## 🔑 Environment Configuration
The backend configuration is managed via `backend/.env`.

| Variable | Description | Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | SQLite database path | `sqlite:///./data/database.db` |
| `SECRET_KEY` | JWT Signing Key | `change_this` |
| `GEMINI_API_KEY` | Google AI Studio Key (Optional) | `None` (Mock Mode) |
