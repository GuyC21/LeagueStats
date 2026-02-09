from fastapi import APIRouter, HTTPException, Depends, Query
from sqlmodel import Session, delete
from app.db.session import get_session
from app.crud import champion as crud_champion
from app.models.champion import Champion
from app.models.champion import ChampionCreate, ChampionUpdate, ChampionRead
from app.seed import seed_db
from app.schemas.recommendation import RecommendationRead
from app.crud import recommendation as crud_rec

router = APIRouter()


from app.models.user import User
from app.api import deps

@router.post("/", response_model=Champion, status_code=201)
def create_champion(
    champion: ChampionCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
):
    return crud_champion.create_champion(session=session, champion=champion)


@router.post("/reset", status_code=200)
def reset_database(
    session: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
):
    """
    Resets the database to the initial state from the CSV.
    1. Deletes all current champions.
    2. Re-runs the seed function.
    """
    if not current_user.is_superuser:
         raise HTTPException(status_code=400, detail="Not enough privileges")
         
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
    role: str | None = Query(
        default=None, description="Filter by lane (TOP, JUNGLE, MID, ADC, SUPPORT)"
    ),
):
    return crud_champion.get_champions(
        session=session, offset=offset, limit=limit, role=role
    )


@router.get("/{champion_id}", response_model=ChampionRead)
def read_champion(champion_id: int, session: Session = Depends(get_session)):
    db_champion = crud_champion.get_champion(session=session, champion_id=champion_id)
    if not db_champion:
        raise HTTPException(status_code=404, detail="Champion not found")
    return db_champion


@router.get("/{champion_id}/recommendations", response_model=RecommendationRead)
def read_champion_recommendations(
    champion_id: int, session: Session = Depends(get_session)
):
    """
    Get recommended builds, runes, and summoner spells for a champion.
    Returns 404 if no recommendations exist for this champion.
    """
    db_champion = crud_champion.get_champion(session=session, champion_id=champion_id)
    if not db_champion:
        raise HTTPException(status_code=404, detail="Champion not found")
    
    recs = crud_rec.get_recommendations(db_champion.name, db_champion.champion_class)
    if not recs:
        raise HTTPException(status_code=404, detail="Recommendations not found for this champion")
    return recs


@router.put("/{champion_id}", response_model=Champion)
def update_champion(
    champion_id: int,
    champion_in: ChampionUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
):
    db_champion = crud_champion.get_champion(session=session, champion_id=champion_id)
    if not db_champion:
        raise HTTPException(status_code=404, detail="Champion not found")
    return crud_champion.update_champion(
        session=session, db_champion=db_champion, champion_in=champion_in
    )


@router.delete("/{champion_id}")
def delete_champion(
    champion_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
):
    db_champion = crud_champion.get_champion(session=session, champion_id=champion_id)
    if not db_champion:
        raise HTTPException(status_code=404, detail="Champion not found")
    crud_champion.delete_champion(session=session, db_champion=db_champion)
    return {"ok": True}


@router.get("/stats/summary")
def get_stats_summary(session: Session = Depends(get_session)):
    """
    Enhancement: Get aggregated statistics across all champions.
    Returns average win/pick/ban rates and top class/role.
    """
    from app.schemas.stats import ChampionStatsSummary
    
    summary_data = crud_champion.get_champion_stats_summary(session=session)
    return ChampionStatsSummary(**summary_data)
