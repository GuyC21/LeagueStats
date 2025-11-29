import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool
from app.main import app
from app.db.session import get_session 
from app.models import Movie

sqlite_url = "sqlite://" 

engine = create_engine(
    sqlite_url, 
    connect_args={"check_same_thread": False}, 
    poolclass=StaticPool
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

def test_create_movie(client: TestClient):
    response = client.post(
        "/api/v1/movies/",  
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
    # Create dummy data
    client.post("/api/v1/movies/", json={"title": "Movie A", "year": 2000})
    client.post("/api/v1/movies/", json={"title": "Movie B", "year": 2001})

    response = client.get("/api/v1/movies/")
    data = response.json()

    assert response.status_code == 200
    assert len(data) == 2
    assert data[0]["title"] == "Movie A"
    assert data[1]["title"] == "Movie B"

def test_read_movie_by_id(client: TestClient):
    create_res = client.post("/api/v1/movies/", json={"title": "Finding Nemo"})
    movie_id = create_res.json()["id"]

    response = client.get(f"/api/v1/movies/{movie_id}")
    data = response.json()

    assert response.status_code == 200
    assert data["title"] == "Finding Nemo"
    assert data["id"] == movie_id

def test_update_movie(client: TestClient):
    create_res = client.post("/api/v1/movies/", json={"title": "Old Title", "rating": 5.0})
    movie_id = create_res.json()["id"]

    response = client.put(f"/api/v1/movies/{movie_id}", json={"title": "New Title"})
    data = response.json()

    assert response.status_code == 200
    assert data["title"] == "New Title"
    assert data["rating"] == 5.0 

def test_delete_movie(client: TestClient):
    create_res = client.post("/api/v1/movies/", json={"title": "To Delete"})
    movie_id = create_res.json()["id"]

    del_res = client.delete(f"/api/v1/movies/{movie_id}")
    assert del_res.status_code == 200
    assert del_res.json() == {"ok": True}

    get_res = client.get(f"/api/v1/movies/{movie_id}")
    assert get_res.status_code == 404

def test_read_movie_not_found(client: TestClient):
    # Try to get an ID that doesn't exist (e.g., 999)
    response = client.get("/api/v1/movies/999")
    assert response.status_code == 404
    assert response.json() == {"detail": "Movie not found"}

def test_update_movie_not_found(client: TestClient):
    # Try to update a non-existent movie
    response = client.put(
        "/api/v1/movies/999", 
        json={"title": "Ghost Movie"}
    )
    assert response.status_code == 404

def test_delete_movie_not_found(client: TestClient):
    # Try to delete a non-existent movie
    response = client.delete("/api/v1/movies/999")
    assert response.status_code == 404

def test_create_movie_invalid_rating(client: TestClient):
    # Your schema says rating must be between 0 and 10
    response = client.post(
        "/api/v1/movies/",
        json={"title": "Bad Rating", "rating": 15.0} # 15 is too high
    )
    assert response.status_code == 422 # Unprocessable Entity (Validation Error)

def test_read_movies_pagination(client: TestClient):
    # Create 3 movies
    client.post("/api/v1/movies/", json={"title": "Movie 1", "year": 2000})
    client.post("/api/v1/movies/", json={"title": "Movie 2", "year": 2001})
    client.post("/api/v1/movies/", json={"title": "Movie 3", "year": 2002})

    # Test Limit: Ask for only 1 movie
    response = client.get("/api/v1/movies/?limit=1")
    data = response.json()
    assert len(data) == 1
    assert data[0]["title"] == "Movie 1"

    # Test Offset: Skip the first movie, ask for 1
    response = client.get("/api/v1/movies/?offset=1&limit=1")
    data = response.json()
    assert len(data) == 1
    assert data[0]["title"] == "Movie 2"

def test_read_movies_limit_exceeded(client: TestClient):
    """Verify that asking for too many movies triggers a validation error"""
    # Our API code (Query param) says le=100
    response = client.get("/api/v1/movies/?limit=101")
    assert response.status_code == 422 # Validation Error
    
def test_create_movie_title_too_long(client: TestClient):
    """Verify that a massive title is rejected"""
    # Create a title with 256 characters (limit is 255)
    huge_title = "a" * 256
    response = client.post(
        "/api/v1/movies/",
        json={"title": huge_title, "year": 2020}
    )
    assert response.status_code == 422 # Validation Error

def test_create_movie_invalid_year(client: TestClient):
    """Verify logical year constraints"""
    response = client.post(
        "/api/v1/movies/",
        json={"title": "Future Movie", "year": 3000}
    )
    assert response.status_code == 422