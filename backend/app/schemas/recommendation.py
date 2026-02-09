from pydantic import BaseModel
from typing import List, Dict

class RuneSelection(BaseModel):
    id: int
    selections: List[int]

class RunesRecommendation(BaseModel):
    primary: RuneSelection
    secondary: RuneSelection

class ItemsRecommendation(BaseModel):
    starting: List[int]
    core: List[int]
    luxury: List[int]

class RecommendationRead(BaseModel):
    spells: List[int]
    runes: RunesRecommendation
    items: ItemsRecommendation
