from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.db.session import create_db_and_tables
from app.api.v1.endpoints import movies


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(title="CinemaPlanet", lifespan=lifespan)

app.include_router(movies.router, prefix="/api/v1/movies", tags=["movies"])


@app.get("/health")
def health_check():
    return {"status": "ok"}
