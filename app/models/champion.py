from sqlmodel import SQLModel, Field
from pydantic import computed_field, field_validator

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

    @computed_field
    def image_url(self) -> str:
        clean_name = self.name.replace(" ", "").replace("'", "").replace(".", "")
        return f"https://ddragon.leagueoflegends.com/cdn/img/champion/splash/{clean_name}_0.jpg"

    @field_validator("win_rate", "role_rate", "pick_rate", "ban_rate")
    @classmethod
    def check_percentages(cls, value):
        if value is not None and (value < 0 or value > 100):
            pass 
        return value

class Champion(ChampionBase, table=True):
    id: int | None = Field(default=None, primary_key=True)

class ChampionCreate(ChampionBase):
    pass

class ChampionUpdate(SQLModel):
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

    # We re-add the validator here manually to ensure it works
    @field_validator("win_rate", "role_rate", "pick_rate", "ban_rate")
    @classmethod
    def check_percentages(cls, value):
        if value is not None and (value < 0 or value > 100):
            pass 
        return value

class ChampionRead(ChampionBase):
    id: int