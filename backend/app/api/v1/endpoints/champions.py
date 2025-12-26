from fastapi import APIRouter, HTTPException, Depends, Query
from sqlmodel import Session, delete
from app.db.session import get_session
# Import the crud module (renamed from movie.py to champion.py)
from app.crud import champion as crud_champion
from app.models.champion import Champion
from app.models.champion import Champion, ChampionCreate, ChampionUpdate, ChampionRead
from app.seed import seed_db

router = APIRouter()

@router.post("/", response_model=Champion, status_code=201)
def create_champion(champion: ChampionCreate, session: Session = Depends(get_session)):
    return crud_champion.create_champion(session=session, champion=champion)

@router.post("/reset", status_code=200)
def reset_database(session: Session = Depends(get_session)):
    """
    Resets the database to the initial state from the CSV.
    1. Deletes all current champions.
    2. Re-runs the seed function.
    """
    statement = delete(Champion)
    session.exec(statement)
    session.commit()
    
    seed_db()
    
    return {"message": "Database successfully reset to initial CSV state."}

@router.get("/", response_model=list[ChampionRead])
def read_champions(
    session: Session = Depends(get_session),
    offset: int = 0,
    limit: int = Query(default=1000, le=1000),
    role: str | None = Query(default=None, description="Filter by lane (TOP, JUNGLE, MID, ADC, SUPPORT)")
):
    return crud_champion.get_champions(session=session, offset=offset, limit=limit, role=role)

@router.get("/{champion_id}", response_model=ChampionRead)
def read_champion(champion_id: int, session: Session = Depends(get_session)):
    db_champion = crud_champion.get_champion(session=session, champion_id=champion_id)
    if not db_champion:
        raise HTTPException(status_code=404, detail="Champion not found")
    return db_champion

@router.put("/{champion_id}", response_model=Champion)
def update_champion(
    champion_id: int, champion_in: ChampionUpdate, session: Session = Depends(get_session)
):
    db_champion = crud_champion.get_champion(session=session, champion_id=champion_id)
    if not db_champion:
        raise HTTPException(status_code=404, detail="Champion not found")
    return crud_champion.update_champion(
        session=session, db_champion=db_champion, champion_in=champion_in
    )

@router.delete("/{champion_id}")
def delete_champion(champion_id: int, session: Session = Depends(get_session)):
    db_champion = crud_champion.get_champion(session=session, champion_id=champion_id)
    if not db_champion:
        raise HTTPException(status_code=404, detail="Champion not found")
    crud_champion.delete_champion(session=session, db_champion=db_champion)
    return {"ok": True}