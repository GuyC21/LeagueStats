from fastapi import APIRouter

from app.api.v1.endpoints import champions, login, chat, health

api_router = APIRouter()
api_router.include_router(login.router, tags=["login"])
api_router.include_router(health.router, prefix="/health", tags=["health"])
api_router.include_router(champions.router, prefix="/champions", tags=["champions"])
api_router.include_router(chat.router, prefix="/chat", tags=["chat"])
