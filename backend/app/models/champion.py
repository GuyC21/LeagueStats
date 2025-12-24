from sqlmodel import SQLModel, Field
from pydantic import computed_field, field_validator

class ChampionBase(SQLModel):
    # Duplicates allowed (for different roles like Yasuo Mid vs Top)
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
        # 1. Handle Riot's weird naming exceptions
        exceptions = {
            "Kha'Zix": "Khazix",      # Case sensitivity: KhaZix -> Khazix
            "Cho'Gath": "Chogath",    # ChoGath -> Chogath
            "Vel'Koz": "Velkoz",
            "Kai'Sa": "Kaisa",
            "Bel'Veth": "Belveth",
            "Kog'Maw": "KogMaw",
            "Rek'Sai": "RekSai",
            "Wukong": "MonkeyKing",   # The biggest exception!
            "Renata Glasc": "Renata",
            "Nunu & Willump": "Nunu",
            "LeBlanc": "Leblanc",
        }
        
        if self.name in exceptions:
            clean_name = exceptions[self.name]
        else:
            # 2. Standard Logic for 95% of champions (Remove special chars)
            # "Dr. Mundo" -> "DrMundo", "Lee Sin" -> "LeeSin"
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
    # Completely optional fields for updates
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
        if value is not None and (value < 0 or value > 100):
            pass 
        return value

class ChampionRead(ChampionBase):
    id: int
