from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.db.session import create_db_and_tables
from app.api.v1.endpoints import champions


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(
    title="LeagueStats API",
    version="1.0",
    lifespan=lifespan
)

app.include_router(champions.router, prefix="/api/v1/champions", tags=["champions"])

@app.get("/")
def root():
    return {"message": "Welcome to the League of Legends Stats API! Visit /docs for swagger UI."}
