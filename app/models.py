from sqlmodel import Field
from app.schemas.movie import MovieBase  # Import the base from the new location


class Movie(MovieBase, table=True):
    id: int | None = Field(default=None, primary_key=True)
