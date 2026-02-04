from pydantic import BaseModel


class ChampionStatsSummary(BaseModel):
    """
    Aggregated statistics summary across all champions.
    """
    total_champions: int
    avg_win_rate: float
    avg_pick_rate: float
    avg_ban_rate: float
    top_class: str
    top_class_count: int
    top_role: str
    top_role_count: int
