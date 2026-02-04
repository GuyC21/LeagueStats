import asyncio
import os
import random
import logging
from redis import asyncio as aioredis
from sqlmodel import Session, select
from app.db.session import engine
from app.models.champion import Champion

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
LOCK_KEY = "refresh_stats_lock"
LOCK_TIMEOUT = 60  # seconds

async def get_redis_client():
    return await aioredis.from_url(REDIS_URL)

async def refresh_champion_stats():
    """
    Simulates fetching new stats from Riot and updating the local DB.
    Includes Idempotency check via Redis.
    """
    redis = await get_redis_client()
    
    # --- IDEMPOTENCY CHECK ---
    # Try to set a lock key. If it exists (nx=True returns False), a job is already running.
    is_locked = await redis.set(LOCK_KEY, "locked", ex=LOCK_TIMEOUT, nx=True)
    
    if not is_locked:
        logger.warning("Skipping (Idempotent): A refresh job is already running.")
        return

    try:
        logger.info("Refresh started: Fetching data from Riot (Simulated)...")
        
        # Simulate Network Latency
        await asyncio.sleep(3) 

        # Database Update Logic
        with Session(engine) as session:
            champions = session.exec(select(Champion)).all()
            for champ in champions:
                # Simulate stat updates
                champ.win_rate = round(random.uniform(45.0, 55.0), 2)
                champ.pick_rate = round(random.uniform(1.0, 20.0), 2)
                champ.ban_rate = round(random.uniform(0.0, 40.0), 2)
                session.add(champ)
            
            session.commit()
            logger.info(f"Updated stats for {len(champions)} champions.")

        logger.info("Refresh complete.")

    except Exception as e:
        logger.error(f"Refresh failed: {e}")
    finally:
        # Release the lock
        await redis.delete(LOCK_KEY)
        await redis.close()

if __name__ == "__main__":
    asyncio.run(refresh_champion_stats())
