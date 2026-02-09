import json
import os
from typing import Dict, Any
from app.schemas.recommendation import RecommendationRead

RECOMMENDATIONS_FILE = os.path.join(os.path.dirname(__file__), "../../data/recommendations.json")

def get_standard_build(champion_class: str) -> dict:
    # Normalize class to handle potential formatting
    c_class = champion_class.lower() if champion_class else "fighter"
    
    if "marksman" in c_class:
        return {
            "spells": [4, 7], # Flash, Heal
            "runes": {
                "primary": { "id": 8000, "selections": [8008, 9111, 9104, 8014] }, # Precision
                "secondary": { "id": 8100, "selections": [8139, 8106] } # Domination
            },
            "items": {
                "starting": [1055, 2003, 3340],
                "core": [3006, 3031, 3046], 
                "luxury": [3026, 3072, 3139]
            }
        }
    elif "mage" in c_class or "support" in c_class:
        return {
            "spells": [4, 12], # Flash, TP
            "runes": {
                "primary": { "id": 8200, "selections": [8229, 8226, 8210, 8237] }, # Sorcery
                "secondary": { "id": 8300, "selections": [8304, 8345] } # Inspiration
            },
            "items": {
                "starting": [1056, 2003, 3340],
                "core": [3020, 6653, 3089], 
                "luxury": [3135, 3165, 3157]
            }
        }
    elif "tank" in c_class:
        return {
            "spells": [4, 12],
            "runes": {
                "primary": { "id": 8400, "selections": [8437, 8446, 8429, 8451] }, # Resolve
                "secondary": { "id": 8000, "selections": [9111, 8299] } # Precision
            },
            "items": {
                "starting": [1054, 2003, 3340],
                "core": [3047, 6662, 3068], 
                "luxury": [3075, 3143, 8001]
            }
        }
    elif "assassin" in c_class:
        return {
            "spells": [4, 14], # Flash, Ignite
            "runes": {
                "primary": { "id": 8100, "selections": [8112, 8143, 8138, 8105] }, # Domination
                "secondary": { "id": 8000, "selections": [8009, 9104] } # Precision
            },
            "items": {
                "starting": [1055, 2003, 3340],
                "core": [3158, 6692, 3142], 
                "luxury": [3156, 3179, 6693]
            }
        }
    else: # Fighter/Default
        return {
            "spells": [4, 12],
            "runes": {
                "primary": { "id": 8000, "selections": [8010, 9111, 9104, 8299] }, # Precision
                "secondary": { "id": 8400, "selections": [8444, 8451] } # Resolve
            },
            "items": {
                "starting": [1055, 2003, 3340],
                "core": [3047, 6630, 3071], 
                "luxury": [6333, 3053, 3026]
            }
        }

def get_recommendations(champion_name: str, champion_class: str = None) -> RecommendationRead | None:
    data = {}
    if os.path.exists(RECOMMENDATIONS_FILE):
        try:
            with open(RECOMMENDATIONS_FILE, "r") as f:
                data = json.load(f)
        except json.JSONDecodeError:
            pass
    
    champion_data = data.get(champion_name)
    
    # Fallback if not found in JSON but class is provided
    if not champion_data and champion_class:
        champion_data = get_standard_build(champion_class)
        
    if not champion_data:
        return None
        
    return RecommendationRead(**champion_data)
