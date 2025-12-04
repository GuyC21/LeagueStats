from fastapi import APIRouter, HTTPException, Depends, Query
from sqlmodel import Session
from app.db.session import get_session
from app.crud import movie as crud_movie
from app.models import Movie
from app.schemas.movie import MovieCreate, MovieUpdate

router = APIRouter()


@router.post("/", response_model=Movie, status_code=201)
def create_movie(movie: MovieCreate, session: Session = Depends(get_session)):
    return crud_movie.create_movie(session=session, movie=movie)


@router.get("/", response_model=list[Movie])
def read_movies(
    session: Session = Depends(get_session),
    offset: int = 0,
    limit: int = Query(default=10, le=100),
):
    return crud_movie.get_movies(session=session, offset=offset, limit=limit)


@router.get("/{movie_id}", response_model=Movie)
def read_movie(movie_id: int, session: Session = Depends(get_session)):
    db_movie = crud_movie.get_movie(session=session, movie_id=movie_id)
    if not db_movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return db_movie


@router.put("/{movie_id}", response_model=Movie)
def update_movie(
    movie_id: int, movie_in: MovieUpdate, session: Session = Depends(get_session)
):
    db_movie = crud_movie.get_movie(session=session, movie_id=movie_id)
    if not db_movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return crud_movie.update_movie(
        session=session, db_movie=db_movie, movie_in=movie_in
    )


@router.delete("/{movie_id}")
def delete_movie(movie_id: int, session: Session = Depends(get_session)):
    db_movie = crud_movie.get_movie(session=session, movie_id=movie_id)
    if not db_movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    crud_movie.delete_movie(session=session, db_movie=db_movie)
    return {"ok": True}
