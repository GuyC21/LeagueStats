from fastapi import FastAPI, HTTPException, Depends
from sqlmodel import Session, select
from typing import List
from contextlib import asynccontextmanager
from app.database import create_db_and_tables, get_session
from app.models import Movie, MovieCreate, MovieUpdate

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()  
    yield                  
    print("api was shut down")

app = FastAPI(title="CinemaPlanet", lifespan=lifespan)

@app.post("/movies/", response_model=Movie, status_code=201)
def create_movie(movie: MovieCreate, session: Session = Depends(get_session)):
    db_movie = Movie(**movie.model_dump())
    session.add(db_movie)
    session.commit()
    session.refresh(db_movie)
    return db_movie

@app.get("/movies/", response_model=List[Movie])
def read_movies(offset: int = 0, limit: int = 10, session: Session = Depends(get_session)):
    movies = session.exec(select(Movie).offset(offset).limit(limit)).all()
    return movies

@app.get("/movies/{movie_id}", response_model=Movie)
def read_movie(movie_id: int, session: Session = Depends(get_session)):
    movie = session.get(Movie, movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return movie

@app.put("/movies/{movie_id}", response_model=Movie)
def update_movie(movie_id: int, movie_data: MovieUpdate, session: Session = Depends(get_session)):
    movie = session.get(Movie, movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    hero_data = movie_data.model_dump(exclude_unset=True)
    for key, value in hero_data.items():
        setattr(movie, key, value)
        
    session.add(movie)
    session.commit()
    session.refresh(movie)
    return movie

@app.delete("/movies/{movie_id}")
def delete_movie(movie_id: int, session: Session = Depends(get_session)):
    movie = session.get(Movie, movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    session.delete(movie)
    session.commit()
    return {"ok": True}