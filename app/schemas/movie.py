from sqlmodel import SQLModel, Field
from pydantic import field_validator

def validate_rating(rate: float | None) -> float | None:
    if rate is not None and (rate < 0 or rate > 10):
        raise ValueError("Rating must be between 0 and 10")
    return rate

class MovieBase(SQLModel):
    title: str = Field(index=True, max_length=255)
    overview: str | None = Field(default=None, max_length=1000)
    year: int | None = Field(default=None, ge=1888, le=2100)               
    rating: float | None = Field(default=None)
    genre: str | None = Field(default=None, max_length=100)

    @field_validator("rating")  
    @classmethod
    def check_rating(cls, rate):
        return validate_rating(rate)

class MovieCreate(MovieBase):
    pass

class MovieUpdate(MovieBase):
    title: str | None = Field(default=None, max_length=255)
    ooverview: str | None = Field(default=None, max_length=1000)
    year: int | None = Field(default=None, ge=1888, le=2100)
    rating: float | None = None
    genre: str | None = Field(default=None, max_length=100)
    
    @field_validator("rating")
    @classmethod
    def check_rating(cls, rate):
        return validate_rating(rate)