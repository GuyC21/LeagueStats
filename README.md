# CinemaPlanet API

A **CRUD API** built with **FastAPI**, **SQLModel**, and **SQLite**.
The API allows users to list, create, update, and delete movies from a curated catalogue, supporting both local development and Dockerized deployment.

## 🧭 Project Overview

| Component            | Description                                         |
| :------------------- | :-------------------------------------------------- |
| **Framework**        | **FastAPI** - high-performance Python web framework |
| **ORM Layer**        | **SQLModel** - combines SQLAlchemy + Pydantic       |
| **Database**         | **SQLite** (file-based persistence)                 |
| **Environment Tool** | **uv** - fast Python package & environment manager  |
| **Testing**          | **pytest** + FastAPI TestClient                     |
| **CLI Utility**      | **Typer** - for database seeding and ETL tasks      |
| **Data Source**      | TMDB 5000 Movies Dataset (`.csv`)                   |

---

## 🚀 Run Locally

### 1️⃣ Setup Environment

This project uses **uv** for high-performance dependency management.

```bash
# Initialize and sync dependencies
uv sync

# Activate the virtual environment
# Windows:
.venv\Scripts\activate
# Mac/Linux:
source .venv/bin/activate
```

### 2️⃣ Setup Environment

```bash
python seed.py
```

### 3 Run The Server

```bash
python -m uvicorn main:app --reload
```

## 🐳 Run with Docker

### 1️⃣ Build the Docker image

This build process includes automatic data seeding, so your container starts with a populated database.

```bash
docker build -t cinemaplanet .
```

### 2️⃣ Run the container

Map port 8000 of the container to port 8000 on your machine.

```bash
docker run --name cinemaplanet-container --rm -p 8000:8000 cinemaplanet
```

### 3️⃣ Open:

👉 http://localhost:8000/movies

## 🧩 Endpoints

| Method     | Path         | Description                          |
| :--------- | :----------- | :----------------------------------- |
| **POST**   | /movies/     | Add a new movie to the catalogue     |
| **GET**    | /movies/{id} | Retrieve details of a specific movie |
| **GET**    | /movies/     | Retrieve a list of movies            |
| **PUT**    | /movies/{id} | Update an existing movie's details   |
| **DELETE** | /movies/{id} | Permanently delete a movie           |

## Example POST request (using curl):

curl -X POST "[http://127.0.0.1:8000/movies/](http://127.0.0.1:8000/movies/)" \
 -H "Content-Type: application/json" \
 -d '{"title": "Oppenheimer", "year": 2023, "rating": 9.0, "genre": "Drama"}'

### 🌱 Database Management (Typer CLI)

This project includes an ETL script powered by Typer to manage data ingestion.

## 🎬 Seed Command

Reads the tmdb_5000_movies.csv file and intelligently imports movies into the SQLite database.

1. Idempotent: It checks existing IDs before inserting, so you can run it multiple times without creating duplicates.

2. Robust: Handles parsing errors gracefully.

Run it with:

```bash
python seed.py
```

### 🧪 Tests

This project includes **pytest** tests to verify that all main API routes work as expected. The tests use FastAPI’s built-in TestClient to simulate real HTTP requests entirely in memory - no server startup required.

```bash
# Run locally
python -m pytest

# Run inside Docker (Verification)
docker run --rm cinemaplanet python -m pytest
```

### ✅ What’s tested:

1. POST /movies - verifies that a new movie (with auto-generated ID) can be created.
2. GET /movies - checks that the list of movies is returned correctly.
3. GET /movies/{id} - ensures individual movie retrieval works (and returns 404 for missing IDs).
4. PUT /movies/{id} - ensures that an existing movie can be updated.
5. DELETE /movies/{id} - confirms that a movie can be deleted successfully.

Detailed results are displayed directly in the terminal after running the command.
