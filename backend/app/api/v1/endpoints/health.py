import os
from fastapi import APIRouter, HTTPException
from sqlmodel import select, Session
from app.db.session import get_session
from app.models.champion import Champion

router = APIRouter()


@router.get("/")
async def health_check():
    """
    Health check endpoint to verify API and database connectivity.
    Returns status information about the service.
    """
    try:
        # Check database connection
        from app.db.session import engine
        with Session(engine) as session:
            # Simple query to verify DB is accessible
            statement = select(Champion).limit(1)
            session.exec(statement).first()
        
        db_status = "healthy"
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"
    
    # Check Redis (if available)
    redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
    redis_status = "not configured"
    
    if redis_url:
        try:
            from redis import asyncio as aioredis
            redis_client = await aioredis.from_url(redis_url)
            await redis_client.ping()
            await redis_client.close()
            redis_status = "healthy"
        except Exception as e:
            redis_status = f"unhealthy: {str(e)}"
    
    overall_status = "healthy" if db_status == "healthy" else "degraded"
    
    return {
        "status": overall_status,
        "database": db_status,
        "redis": redis_status,
        "version": "1.0"
    }
