from sqlmodel import Session, select
from app.models import Movie
from app.schemas.movie import MovieCreate, MovieUpdate


def get_movie(session: Session, movie_id: int) -> Movie | None:
    return session.get(Movie, movie_id)


def get_movies(session: Session, offset: int = 0, limit: int = 10) -> list[Movie]:
    statement = select(Movie).offset(offset).limit(limit)
    return session.exec(statement).all()


def create_movie(session: Session, movie: MovieCreate) -> Movie:
    db_movie = Movie.model_validate(movie)
    session.add(db_movie)
    session.commit()
    session.refresh(db_movie)
    return db_movie


def update_movie(session: Session, db_movie: Movie, movie_in: MovieUpdate) -> Movie:
    movie_data = movie_in.model_dump(exclude_unset=True)
    for key, value in movie_data.items():
        setattr(db_movie, key, value)

    session.add(db_movie)
    session.commit()
    session.refresh(db_movie)
    return db_movie


def delete_movie(session: Session, db_movie: Movie) -> None:
    session.delete(db_movie)
    session.commit()
