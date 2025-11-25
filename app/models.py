from sqlmodel import SQLModel, Field
from pydantic import field_validator 

class MovieBase(SQLModel):
    title: str = Field(index=True)
    overview: str | None = None           
    year: int | None = None               
    rating: float | None = Field(default=None)
    genre: str | None = None

    @field_validator("rating")
    @classmethod
    def validate_rating(cls, v: float | None) -> float | None:
        if v is not None and (v < 0 or v > 10):
            raise ValueError("Rating must be between 0 and 10")
        return v

class Movie(MovieBase, table=True):
    id: int | None = Field(default=None, primary_key=True)

class MovieCreate(MovieBase):
    pass

class MovieUpdate(SQLModel):
    title: str | None = None
    overview: str | None = None
    year: int | None = None
    rating: float | None = None
    genre: str | None = None
    
    @field_validator("rating")
    @classmethod
    def validate_rating(cls, v: float | None) -> float | None:
        if v is not None and (v < 0 or v > 10):
            raise ValueError("Rating must be between 0 and 10")
        return v