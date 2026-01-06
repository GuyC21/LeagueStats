from fastapi import APIRouter

from app.api.v1.endpoints import champions, login

api_router = APIRouter()
api_router.include_router(login.router, tags=["login"])
api_router.include_router(champions.router, prefix="/champions", tags=["champions"])
