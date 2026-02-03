import pytest
from datetime import timedelta
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

from app.main import app
from app.db.session import get_session
from app.core import security
from app.core.config import settings
from app.models.user import User

# Use in-memory SQLite for testing
sqlite_url = "sqlite://"

engine = create_engine(
    sqlite_url, connect_args={"check_same_thread": False}, poolclass=StaticPool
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


@pytest.fixture(name="test_user")
def test_user_fixture(session: Session):
    """Create a test user"""
    hashed_password = security.get_password_hash("testpass123")
    user = User(
        email="test@example.com",
        hashed_password=hashed_password,
        is_active=True,
        is_superuser=False,
        full_name="Test User"
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


@pytest.fixture(name="test_superuser")
def test_superuser_fixture(session: Session):
    """Create a test superuser"""
    hashed_password = security.get_password_hash("adminpass123")
    user = User(
        email="admin@test.com",
        hashed_password=hashed_password,
        is_active=True,
        is_superuser=True,
        full_name="Admin User"
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


# --- TEST 1: Token Generation ---
def test_create_access_token():
    """Verify that create_access_token produces valid JWTs"""
    token = security.create_access_token(subject="user123")
    
    assert token is not None
    assert isinstance(token, str)
    assert len(token) > 0
    
    # Decode and verify structure
    from jose import jwt
    payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    assert payload["sub"] == "user123"
    assert "exp" in payload


# --- TEST 2: Login and Token Retrieval ---
def test_login_valid_credentials(client: TestClient, test_user: User):
    """Test successful login with valid credentials"""
    response = client.post(
        "/api/v1/login/access-token",
        data={"username": "test@example.com", "password": "testpass123"}
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_invalid_password(client: TestClient, test_user: User):
    """Test login with incorrect password"""
    response = client.post(
        "/api/v1/login/access-token",
        data={"username": "test@example.com", "password": "wrongpassword"}
    )
    
    assert response.status_code == 400
    assert response.json()["detail"] == "Incorrect email or password"


def test_login_nonexistent_user(client: TestClient):
    """Test login with non-existent user"""
    response = client.post(
        "/api/v1/login/access-token",
        data={"username": "ghost@example.com", "password": "anypass"}
    )
    
    assert response.status_code == 400


# --- TEST 3: Expired Token Handling ---
def test_expired_token_rejected(client: TestClient, test_user: User):
    """Test that expired tokens are rejected"""
    # Create a token that expires immediately
    expired_token = security.create_access_token(
        subject=str(test_user.id),
        expires_delta=timedelta(seconds=-1)  # Already expired
    )
    
    # Try to access a protected endpoint
    response = client.post(
        "/api/v1/champions/",
        json={
            "name": "TestChamp",
            "champion_class": "Fighter",
            "role": "TOP",
            "tier": "A",
            "score": 50.0,
            "win_rate": 50.0
        },
        headers={"Authorization": f"Bearer {expired_token}"}
    )
    
    # Should be rejected with 403 Forbidden
    assert response.status_code == 403
    assert "Could not validate credentials" in response.json()["detail"]


# --- TEST 4: Missing Token ---
def test_missing_token_rejected(client: TestClient):
    """Test that protected endpoints reject requests without tokens"""
    response = client.post(
        "/api/v1/champions/",
        json={
            "name": "TestChamp",
            "champion_class": "Fighter",
            "role": "TOP",
            "tier": "A",
            "score": 50.0,
            "win_rate": 50.0
        }
    )
    
    # Should be rejected with 401 Unauthorized
    assert response.status_code == 401


# --- TEST 5: Role-Based Access (is_superuser) ---
def test_reset_endpoint_requires_superuser(client: TestClient, test_user: User, session: Session):
    """Test that /reset endpoint requires superuser privileges"""
    # Login as regular user
    login_response = client.post(
        "/api/v1/login/access-token",
        data={"username": "test@example.com", "password": "testpass123"}
    )
    token = login_response.json()["access_token"]
    
    # Try to reset database (requires superuser)
    response = client.post(
        "/api/v1/champions/reset",
        headers={"Authorization": f"Bearer {token}"}
    )
    
    # Should be rejected with 400 (Not enough privileges)
    assert response.status_code == 400
    assert "Not enough privileges" in response.json()["detail"]


def test_reset_endpoint_allows_superuser(client: TestClient, test_superuser: User):
    """Test that superusers can access /reset endpoint"""
    # Login as superuser
    login_response = client.post(
        "/api/v1/login/access-token",
        data={"username": "admin@test.com", "password": "adminpass123"}
    )
    token = login_response.json()["access_token"]
    
    # Try to reset database
    response = client.post(
        "/api/v1/champions/reset",
        headers={"Authorization": f"Bearer {token}"}
    )
    
    # Should succeed
    assert response.status_code == 200
    assert "successfully reset" in response.json()["message"]


# --- TEST 6: Inactive User ---
def test_inactive_user_rejected(client: TestClient, session: Session):
    """Test that inactive users cannot authenticate"""
    hashed_password = security.get_password_hash("testpass")
    inactive_user = User(
        email="inactive@example.com",
        hashed_password=hashed_password,
        is_active=False,
        is_superuser=False
    )
    session.add(inactive_user)
    session.commit()
    
    response = client.post(
        "/api/v1/login/access-token",
        data={"username": "inactive@example.com", "password": "testpass"}
    )
    
    assert response.status_code == 400
    assert "Inactive user" in response.json()["detail"]
