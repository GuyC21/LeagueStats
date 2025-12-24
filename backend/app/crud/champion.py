from sqlmodel import Session, select
from app.models.champion import Champion
from app.models.champion import ChampionCreate, ChampionUpdate

def get_champion(session: Session, champion_id: int) -> Champion | None:
    return session.get(Champion, champion_id)

def get_champions(session: Session, offset: int = 0, limit: int = 100, role: str | None = None) -> list[Champion]:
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

def update_champion(session: Session, db_champion: Champion, champion_in: ChampionUpdate) -> Champion:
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