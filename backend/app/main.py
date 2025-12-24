from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware # <--- IMPORT THIS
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

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # Allows GET, POST, PUT, DELETE
    allow_headers=["*"],
)

app.include_router(champions.router, prefix="/api/v1/champions", tags=["champions"])

@app.get("/")
def root():
    return {"message": "Welcome to the League of Legends Stats API!"}