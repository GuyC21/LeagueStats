import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine, select
from sqlmodel.pool import StaticPool

from app.main import app 
from app.database import get_session
from app.models import Movie

sqlite_file_name = "database.db"
sqlite_url = "sqlite://"

engine = create_engine(
    sqlite_url, 
    connect_args={"check_same_thread": False}, 
    poolclass=StaticPool
)


@pytest.fixture(name="session")
def session_fixture():
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session
    SQLModel.metadata.drop_all(engine)

@pytest.fixture(name="client")
def client_fixture(session: Session):
    def get_session_override():
        return session

    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()

def test_create_movie(client: TestClient):
    response = client.post(
        "/movies/",
        json={
            "title": "Inception",
            "year": 2010,
            "rating": 8.8,
            "genre": "Sci-Fi"
        }
    )
    data = response.json()

    assert response.status_code == 201
    assert data["title"] == "Inception"
    assert data["id"] is not None 
    assert data["genre"] == "Sci-Fi"

def test_read_movies(client: TestClient):
    # First, create two movies
    client.post("/movies/", json={"title": "Movie A", "year": 2000})
    client.post("/movies/", json={"title": "Movie B", "year": 2001})

    response = client.get("/movies/")
    data = response.json()

    assert response.status_code == 200
    assert len(data) == 2
    assert data[0]["title"] == "Movie A"
    assert data[1]["title"] == "Movie B"

def test_read_movie_by_id(client: TestClient):
    response = client.post("/movies/", json={"title": "Finding Nemo"})
    movie_id = response.json()["id"]

    response = client.get(f"/movies/{movie_id}")
    data = response.json()

    assert response.status_code == 200
    assert data["title"] == "Finding Nemo"
    assert data["id"] == movie_id

def test_update_movie(client: TestClient):
    create_res = client.post("/movies/", json={"title": "Old Title", "rating": 5.0})
    movie_id = create_res.json()["id"]

    response = client.put(f"/movies/{movie_id}", json={"title": "New Title"})
    data = response.json()

    assert response.status_code == 200
    assert data["title"] == "New Title"
    assert data["rating"] == 5.0 

def test_delete_movie(client: TestClient):
    create_res = client.post("/movies/", json={"title": "To Delete"})
    movie_id = create_res.json()["id"]

    del_res = client.delete(f"/movies/{movie_id}")
    assert del_res.status_code == 200
    assert del_res.json() == {"ok": True}

    get_res = client.get(f"/movies/{movie_id}")
    assert get_res.status_code == 404