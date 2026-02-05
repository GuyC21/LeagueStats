from fastapi.testclient import TestClient
from sqlmodel import Session
from app.main import app
from app.models.champion import Champion

def test_get_stats_summary(client: TestClient, session: Session):
    """Test that the stats summary enhancement returns correct aggregated data"""
    # Create some dummy data
    champions = [
        Champion(name="Champ1", role="TOP", champion_class="Fighter", tier="A", win_rate=50.0, pick_rate=10.0, ban_rate=5.0),
        Champion(name="Champ2", role="MID", champion_class="Mage", tier="S", win_rate=60.0, pick_rate=20.0, ban_rate=15.0),
        Champion(name="Champ3", role="MID", champion_class="Mage", tier="B", win_rate=40.0, pick_rate=15.0, ban_rate=10.0),
    ]
    for c in champions:
        session.add(c)
    session.commit()

    response = client.get("/api/v1/champions/stats/summary")
    assert response.status_code == 200
    data = response.json()
    
    assert data["total_champions"] == 3
    assert data["avg_win_rate"] == 50.0
    assert data["avg_pick_rate"] == 15.0
    assert data["avg_ban_rate"] == 10.0
    assert data["top_class"] == "Mage"
    assert data["top_class_count"] == 2
    assert data["top_role"] == "MID"
    assert data["top_role_count"] == 2
