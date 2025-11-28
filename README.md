# CinemaPlanet API 🎬

A professional-grade Movie Management API built with **FastAPI**, **SQLModel**, and **Docker**.
Designed to demonstrate advanced software architecture patterns, including Service-Oriented Architecture (SOA), dependency injection, and containerization.

## 🚀 Features

- **RESTful API**: Fully compliant REST endpoints for CRUD operations on movies.
- **Modular Architecture**: Separation of concerns using Routers, Controllers (CRUD), Schemas (Pydantic), and Models (SQLModel).
- **Database**: SQLite for development, ready for PostgreSQL scaling.
- **Validation**: Robust data validation using Pydantic V2.
- **Containerization**: Production-ready Docker support.
- **Testing**: Comprehensive test suite covering happy paths, edge cases, and pagination.

## 🛠️ Tech Stack

- **Language**: Python 3.13+
- **Framework**: FastAPI
- **ORM**: SQLModel (SQLAlchemy + Pydantic)
- **Settings Management**: Pydantic Settings
- **Testing**: Pytest
- **Package Manager**: uv (optional) / pip

## 📂 Project Structure

```text
cinemaplanet/
├── app/
│   ├── api/            # API Route Handlers (Interface Layer)
│   ├── core/           # Configuration & Security (Environment vars)
│   ├── crud/           # Database Logic (Business Logic Layer)
│   ├── db/             # Database Connection & Session management
│   ├── models/         # Database Table Definitions
│   ├── schemas/        # Pydantic Data Transfer Objects (DTOs)
│   ├── main.py         # Application Entrypoint
│   └── seed.py         # Database Seeding Script
├── data/               # SQLite database storage
├── tests/              # Pytest Test Suite
├── Dockerfile          # Container definition
├── pyproject.toml      # Dependencies
└── README.md           # Documentation
```

## ⚡ Getting Started

### Option A: Run with Docker (Recommended)

The easiest way to run the application is using Docker, which handles all dependencies and database seeding automatically.
_No local Python setup required._

1.  **Build & Run** (Auto-seeds the database)
    ```bash
    docker build -t cinemaplanet:v1 .
    docker run -d -p 8000:8000 --name cinema-container cinemaplanet:v1
    ```
2.  **Access API**: [http://localhost:8000/docs]
3.  **Run Tests inside Docker**:
    ```bash
    docker run --rm cinemaplanet:v1 pytest
    ```

### Option B: Run Locally (Development)

**1. Create the Environment (using uv)**
To strictly follow modern Python standards, create a virtual environment first:

```bash
# Install uv if needed
pip install uv

# Create virtual environment
uv venv

# Activate it
# On Windows:
.venv\Scripts\activate
# On Mac/Linux:
source .venv/bin/activate

# Install dependencies
uv pip install .
```

2. Setup Database & Seed (Bonus) This project includes a bonus script to pre-populate your database with initial movie data.

```Bash
# Run the seed script
python -m app.seed
```

4. Run the server:

```Bash
uvicorn app.main:app --reload
```

## 🧪 Running Tests

You can run the full test suite either locally or inside a Docker container. Running in Docker is recommended to ensure the environment matches production exactly.

### Option A: Run in Docker (Recommended)

This requires no local setup (no python or pip install needed).

```bash
# Run tests inside the container and show results
docker run --rm cinemaplanet:v1 pytest

# Run with verbose output to see each test case
docker run --rm cinemaplanet:v1 pytest -v
```

### Option B: Run Locally

Requires dependencies to be installed locally.

```Bash
pytest
```

### 📝 API Endpoints

| Method     | Path                | Description                     |
| :--------- | :------------------ | :------------------------------ |
| **GET**    | /api/v1/movies/     | List movies                     |
| **GET**    | /api/v1/movies/{id} | Get details of a specific movie |
| **POST**   | /api/v1/movies/     | Create a new movie              |
| **PUT**    | /api/v1/movies/{id} | Update an existing movie        |
| **DELETE** | /api/v1/movies/{id} | Permanently delete a movie      |
