# LeageStats API 🎬

A League of Legends champion statistics API built with **FastAPI**, **SQLModel**, and **Docker**.
Designed to demonstrate advanced software architecture patterns, including Service-Oriented Architecture (SOA), dependency injection, and containerization.

## 🚀 Features

- **RESTful API**: Fully compliant REST endpoints for CRUD operations on movies (built with **FastAPI**).
- **Modular Architecture**: Separation of concerns using Routers, Controllers (CRUD), Schemas (Pydantic), and Models (SQLModel).
- **Database**: SQLite for development.
- **Validation**: Robust data validation using Pydantic V2.
- **Containerization**: Production-ready Docker support.
- **Testing**: Comprehensive test suite covering happy paths and edge cases.

## 🛠️ Tech Stack

- **Language**: Python 3.13+
- **Framework**: FastAPI
- **ORM**: SQLAlchemy + Pydantic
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
    docker build -t leaguestats:v1 .
    docker run -d -p 8000:8000 --name leaguestats-container leaguestats:v1
    ```
2.  **Access API**: [http://localhost:8000/docs]
3.  **Run Tests inside Docker**:
    ```bash
    docker run --rm leaguestats:v1 pytest
    ```

### Option B: Run Locally (Development)

**1. Install uv**

- **Linux / macOS (WSL included):**

  ```bash
  curl -LsSf https://astral.sh/uv/install.sh | sh
  # Restart your terminal after this step to ensure 'uv' is recognized
  ```

- **Windows:**
  ```powershell
  pip install uv
  ```

**2. Create the Environment**
This command automatically downloads Python 3.13 if it's missing on your system.

```bash
uv venv --python 3.13
```

**3. Activate the environment**

- **Linux**:

```bash
source .venv/bin/activate
```

- **Windows**

```bash
  .venv\Scripts\activate
```

**4. Install Dependencies**

```bash
uv pip install .
```

**5. Seed Database**

- **Windows**

```bash
python -m app.seed
```

- **Linux**

```bash
uv run python -m app.seed
```

**6. Run The Server**

- **Windows:**

```bash
uvicorn app.main:app --reload
```

- **Linux:**

```bash
.venv/bin/uvicorn app.main:app --reload
```

open it on web at http://127.0.0.1:8000/docs (or another destination if it says so after running the above command)

## 🧪 Running Tests

You can run the full test suite either locally or inside a Docker container. Running in Docker is recommended to ensure the environment matches production exactly.

### Option A: Run in Docker (Recommended)

This requires no local setup (no python or pip install needed).

```bash
# Run tests inside the container and show results
docker run --rm leaguestats:v1 pytest

# Run with verbose output to see each test case
docker run --rm leaguestats:v1 pytest -v
```

### Option B: Run Locally

Requires dependencies to be installed locally.

```Bash
pytest
```

**Linux:**

```bash
pytest -v
```

### 📝 API Endpoints

| Method     | Path                | Description                     |
| :--------- | :------------------ | :------------------------------ |
| **GET**    | /api/v1/movies/     | List movies                     |
| **GET**    | /api/v1/movies/{id} | Get details of a specific movie |
| **POST**   | /api/v1/movies/     | Create a new movie              |
| **PUT**    | /api/v1/movies/{id} | Update an existing movie        |
| **DELETE** | /api/v1/movies/{id} | Permanently delete a movie      |

LeagueStats is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc
