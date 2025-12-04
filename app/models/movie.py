from sqlmodel import Field
from app.schemas.movie import MovieBase


class Movie(MovieBase, table=True):
    id: int | None = Field(default=None, primary_key=True)
