FROM python:3.13-slim

WORKDIR /app

COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv

COPY pyproject.toml uv.lock ./

RUN uv pip install --system .

COPY main.py models.py database.py seed.py ./

COPY tmdb_5000_movies.csv .
RUN python seed.py

COPY tests/ ./tests/
RUN python 

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]