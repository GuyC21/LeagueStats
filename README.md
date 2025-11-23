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
