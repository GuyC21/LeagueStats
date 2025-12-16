from sqlmodel import SQLModel, Field
from pydantic import field_validator, computed_field

# 1. Helper function for validation (Adapted for percentages 0-100)
def validate_percentage(value: float | None) -> float | None:
    if value is not None and (value < 0 or value > 100):
        raise ValueError("Percentage must be between 0 and 100")
    return value

class ChampionBase(SQLModel):
    name: str = Field(index=True, max_length=100)

    champion_class: str = Field(max_length=50)
    role: str = Field(max_length=20)
    tier: str = Field(max_length=10)
    score: float | None = Field(default=None)
    trend: float | None = Field(default=None) 
    win_rate: float | None = Field(default=None)
    role_rate: float | None = Field(default=None) 
    pick_rate: float | None = Field(default=None)   
    ban_rate: float | None = Field(default=None)   
    kda: float | None = Field(default=None)

    # ---------------------------------------------------------
    # The "Magic" Image Field (Auto-generates URL from Name)
    # ---------------------------------------------------------
    @computed_field
    def image_url(self) -> str:
        clean_name = self.name.replace(" ", "").replace("'", "").replace(".", "")
        return f"https://ddragon.leagueoflegends.com/cdn/img/champion/splash/{clean_name}_0.jpg"

    # Validators to ensure data integrity
    @field_validator("win_rate", "role_rate", "pick_rate", "ban_rate")
    @classmethod
    def check_percentages(cls, value):
        return validate_percentage(value)


class Champion(ChampionBase, table=True):
    id: int | None = Field(default=None, primary_key=True)


class ChampionCreate(ChampionBase):
    pass


class ChampionUpdate(ChampionBase):
    name: str | None = Field(default=None, max_length=100)
    champion_class: str | None = Field(default=None, max_length=50)
    role: str | None = Field(default=None, max_length=20)
    tier: str | None = Field(default=None, max_length=10)
    score: float | None = None
    trend: float | None = None
    win_rate: float | None = None
    role_rate: float | None = None
    pick_rate: float | None = None
    ban_rate: float | None = None
    kda: float | None = None

    @field_validator("win_rate", "role_rate", "pick_rate", "ban_rate")
    @classmethod
    def check_percentages(cls, value):
        return validate_percentage(value)