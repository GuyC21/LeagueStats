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
    def validate_rating(cls, rate: float | None) -> float | None:
        if rate is not None and (rate < 0 or rate > 10):
            raise ValueError("Rating must be between 0 and 10")
        return rate

class MovieCreate(MovieBase):
    pass

class MovieUpdate(MovieBase):
    title: str | None = None
    overview: str | None = None
    year: int | None = None
    rating: float | None = None
    genre: str | None = None
    
    @field_validator("rating")
    @classmethod
    def validate_rating(cls, rate: float | None) -> float | None:
        if rate is not None and (rate < 0 or rate > 10):
            raise ValueError("Rating must be between 0 and 10")
        return rate