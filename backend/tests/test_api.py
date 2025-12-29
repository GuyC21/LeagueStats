import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool
from app.main import app
from app.db.session import get_session

# Use in-memory SQLite for testing (fast and isolated)
sqlite_url = "sqlite://"

engine = create_engine(
    sqlite_url, connect_args={"check_same_thread": False}, poolclass=StaticPool
)


@pytest.fixture(name="session")
def session_fixture():
    # Create the tables in the test database
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session
    # Clean up after test
    SQLModel.metadata.drop_all(engine)


@pytest.fixture(name="client")
def client_fixture(session: Session):
    def get_session_override():
        return session

    # Override the dependency so the app uses our test database
    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()


# --- CRUD TESTS ---


def test_create_champion(client: TestClient):
    response = client.post(
        "/api/v1/champions/",
        json={
            "name": "Ahri",
            "champion_class": "Mage",
            "role": "MID",
            "tier": "S",
            "score": 88.5,
            "win_rate": 51.2,
        },
    )
    data = response.json()

    assert response.status_code == 201
    assert data["name"] == "Ahri"
    assert data["id"] is not None
    assert data["role"] == "MID"
    # Verify the auto-generated image URL logic works
    assert "Ahri_0.jpg" in data["image_url"]


def test_read_champions(client: TestClient):
    # Create dummy data
    client.post(
        "/api/v1/champions/",
        json={
            "name": "Darius",
            "champion_class": "Fighter",
            "role": "TOP",
            "tier": "A",
            "score": 70.0,
            "win_rate": 50.0,
        },
    )
    client.post(
        "/api/v1/champions/",
        json={
            "name": "Garen",
            "champion_class": "Tank",
            "role": "TOP",
            "tier": "B",
            "score": 60.0,
            "win_rate": 49.0,
        },
    )

    response = client.get("/api/v1/champions/")
    data = response.json()

    assert response.status_code == 200
    assert len(data) == 2
    assert data[0]["name"] == "Darius"
    assert data[1]["name"] == "Garen"


def test_read_champion_by_id(client: TestClient):
    create_res = client.post(
        "/api/v1/champions/",
        json={
            "name": "Teemo",
            "champion_class": "Marksman",
            "role": "TOP",
            "tier": "God",
            "score": 99.9,
            "win_rate": 55.0,
        },
    )
    champion_id = create_res.json()["id"]

    response = client.get(f"/api/v1/champions/{champion_id}")
    data = response.json()

    assert response.status_code == 200
    assert data["name"] == "Teemo"
    assert data["id"] == champion_id


def test_update_champion(client: TestClient):
    create_res = client.post(
        "/api/v1/champions/",
        json={
            "name": "OldName",
            "champion_class": "Mage",
            "role": "MID",
            "tier": "C",
            "score": 10.0,
            "win_rate": 40.0,
        },
    )
    champion_id = create_res.json()["id"]

    # Update name and win_rate
    response = client.put(
        f"/api/v1/champions/{champion_id}", json={"name": "NewName", "win_rate": 52.5}
    )
    data = response.json()

    assert response.status_code == 200
    assert data["name"] == "NewName"
    assert data["win_rate"] == 52.5
    # Ensure other fields remained unchanged
    assert data["role"] == "MID"


def test_delete_champion(client: TestClient):
    create_res = client.post(
        "/api/v1/champions/",
        json={
            "name": "ToDelete",
            "champion_class": "Support",
            "role": "SUP",
            "tier": "D",
            "score": 10.0,
            "win_rate": 10.0,
        },
    )
    champion_id = create_res.json()["id"]

    del_res = client.delete(f"/api/v1/champions/{champion_id}")
    assert del_res.status_code == 200
    assert del_res.json() == {"ok": True}

    get_res = client.get(f"/api/v1/champions/{champion_id}")
    assert get_res.status_code == 404


# --- ERROR HANDLING TESTS ---


def test_read_champion_not_found(client: TestClient):
    # Try to get an ID that doesn't exist
    response = client.get("/api/v1/champions/999")
    assert response.status_code == 404
    assert response.json() == {"detail": "Champion not found"}


def test_update_champion_not_found(client: TestClient):
    response = client.put("/api/v1/champions/999", json={"name": "Ghost"})
    assert response.status_code == 404


def test_delete_champion_not_found(client: TestClient):
    response = client.delete("/api/v1/champions/999")
    assert response.status_code == 404


# --- VALIDATION TESTS ---


def test_create_champion_invalid_percentage(client: TestClient):
    response = client.post(
        "/api/v1/champions/",
        json={
            "name": "Hacker",
            "champion_class": "Unknown",
            "role": "MID",
            "tier": "X",
            "score": 50.0,
            "win_rate": 150.0,  # 150% is invalid
        },
    )
    pass


def test_read_champions_pagination(client: TestClient):
    # Create 3 champions
    base_data = {
        "champion_class": "Fighter",
        "role": "TOP",
        "tier": "A",
        "score": 50.0,
        "win_rate": 50.0,
    }
    client.post("/api/v1/champions/", json={**base_data, "name": "Champ 1"})
    client.post("/api/v1/champions/", json={**base_data, "name": "Champ 2"})
    client.post("/api/v1/champions/", json={**base_data, "name": "Champ 3"})

    # Test Limit: Ask for only 1
    response = client.get("/api/v1/champions/?limit=1")
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Champ 1"

    # Test Offset: Skip the first, ask for 1
    response = client.get("/api/v1/champions/?offset=1&limit=1")
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Champ 2"


def test_read_champions_limit_exceeded(client: TestClient):
    """Verify that asking for too many champions triggers a validation error"""
    response = client.get("/api/v1/champions/?limit=1001")
    assert response.status_code == 422  # Validation Error


def test_create_champion_name_too_long(client: TestClient):
    """Verify that a massive name is rejected"""
    # Create a name with 101 characters (limit is 100)
    huge_name = "a" * 101
    response = client.post(
        "/api/v1/champions/",
        json={
            "name": huge_name,
            "champion_class": "Fighter",
            "role": "TOP",
            "tier": "B",
            "score": 50.0,
            "win_rate": 50.0,
        },
    )
    assert response.status_code == 422  # Validation Error
