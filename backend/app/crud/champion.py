from sqlmodel import Session, select
from app.models.champion import Champion, ChampionCreate, ChampionUpdate


def get_champion(session: Session, champion_id: int) -> Champion | None:
    return session.get(Champion, champion_id)


def get_champions(
    session: Session, offset: int = 0, limit: int = 100, role: str | None = None
) -> list[Champion]:
    statement = select(Champion)
    if role:
        statement = statement.where(Champion.role == role)

    statement = statement.offset(offset).limit(limit)
    return session.exec(statement).all()


def create_champion(session: Session, champion: ChampionCreate) -> Champion:
    db_champion = Champion.model_validate(champion)
    session.add(db_champion)
    session.commit()
    session.refresh(db_champion)
    return db_champion


def update_champion(
    session: Session, db_champion: Champion, champion_in: ChampionUpdate
) -> Champion:
    champion_data = champion_in.model_dump(exclude_unset=True)
    for key, value in champion_data.items():
        setattr(db_champion, key, value)

    session.add(db_champion)
    session.commit()
    session.refresh(db_champion)
    return db_champion


def delete_champion(session: Session, db_champion: Champion) -> None:
    session.delete(db_champion)
    session.commit()


def get_champion_stats_summary(session: Session) -> dict:
    """
    Calculate aggregated statistics across all champions.
    Returns summary metrics for analytics/reporting.
    """
    from sqlalchemy import func
    from collections import Counter
    
    champions = session.exec(select(Champion)).all()
    
    if not champions:
        return {
            "total_champions": 0,
            "avg_win_rate": 0.0,
            "avg_pick_rate": 0.0,
            "avg_ban_rate": 0.0,
            "top_class": "N/A",
            "top_class_count": 0,
            "top_role": "N/A",
            "top_role_count": 0
        }
    
    # Calculate averages (filter out None values)
    win_rates = [c.win_rate for c in champions if c.win_rate is not None]
    pick_rates = [c.pick_rate for c in champions if c.pick_rate is not None]
    ban_rates = [c.ban_rate for c in champions if c.ban_rate is not None]
    
    avg_win_rate = sum(win_rates) / len(win_rates) if win_rates else 0.0
    avg_pick_rate = sum(pick_rates) / len(pick_rates) if pick_rates else 0.0
    avg_ban_rate = sum(ban_rates) / len(ban_rates) if ban_rates else 0.0
    
    # Find most common class and role
    class_counter = Counter(c.champion_class for c in champions)
    role_counter = Counter(c.role for c in champions)
    
    top_class, top_class_count = class_counter.most_common(1)[0] if class_counter else ("N/A", 0)
    top_role, top_role_count = role_counter.most_common(1)[0] if role_counter else ("N/A", 0)
    
    # Calculate unique champions count
    unique_champion_names = {c.name for c in champions}

    return {
        "total_champions": len(unique_champion_names),
        "avg_win_rate": round(avg_win_rate, 2),
        "avg_pick_rate": round(avg_pick_rate, 2),
        "avg_ban_rate": round(avg_ban_rate, 2),
        "top_class": top_class,
        "top_class_count": top_class_count,
        "top_role": top_role,
        "top_role_count": top_role_count
    }
