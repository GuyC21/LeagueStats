"""
Demo script to showcase the LeagueStats application features.
Runs through key workflows: Health Check, Auth, Data Fetch, Enhancement, Chat.

Usage:
    uv run python -m app.demo
"""
import httpx
import sys


BASE_URL = "http://localhost:8000"
API_URL = f"{BASE_URL}/api/v1"


def print_header(text: str):
    """Print a formatted section header"""
    print("\n" + "=" * 60)
    print(f"  {text}")
    print("=" * 60)


def print_success(text: str):
    """Print success message in green"""
    print(f"✓ {text}")


def print_error(text: str):
    """Print error message in red"""
    print(f"✗ {text}")


def main():
    print_header("LeagueStats Demo - EX3 Final Project")
    print("\nThis script demonstrates the key features of the application.")
    print("Make sure the API is running: docker compose up\n")
    
    # Step 1: Health Check
    print_header("1. Health Check")
    try:
        # Note: We use follow_redirects=True to handle strict slashes (e.g. /health -> /health/)
        client = httpx.Client(follow_redirects=True)
        response = client.get(f"{API_URL}/health/")
        response.raise_for_status()
        health_data = response.json()
        print_success(f"API is {health_data['status']}")
        print(f"  Database: {health_data['database']}")
        print(f"  Redis: {health_data['redis']}")
    except Exception as e:
        print_error(f"Health check failed: {e}")
        print("\nPlease ensure the API is running:")
        print("  docker compose up")
        sys.exit(1)
    
    # Step 2: Authentication
    print_header("2. Authentication (JWT)")
    try:
        response = client.post(
            f"{API_URL}/login/access-token",
            data={"username": "admin@example.com", "password": "admin"}
        )
        response.raise_for_status()
        token_data = response.json()
        token = token_data["access_token"]
        print_success("Successfully logged in as admin@example.com")
        print(f"  Token (first 20 chars): {token[:20]}...")
    except Exception as e:
        print_error(f"Authentication failed: {e}")
        sys.exit(1)
    
    # Step 3: Data Fetch
    print_header("3. Fetching Champions Data")
    try:
        response = client.get(f"{API_URL}/champions/?limit=5")
        response.raise_for_status()
        champions = response.json()
        print_success(f"Retrieved {len(champions)} champions")
        print("\n  Top 5 Champions:")
        for champ in champions[:5]:
            print(f"    • {champ['name']} ({champ['role']}) - WR: {champ.get('win_rate', 'N/A')}%")
    except Exception as e:
        print_error(f"Failed to fetch champions: {e}")
    
    # Step 4: Enhancement - Stats Summary
    print_header("4. Enhancement: Champion Stats Summary")
    try:
        response = client.get(f"{API_URL}/champions/stats/summary")
        response.raise_for_status()
        summary = response.json()
        print_success("Successfully retrieved aggregated statistics")
        print(f"\n  📊 Total Champions: {summary['total_champions']}")
        print(f"  📈 Average Win Rate: {summary['avg_win_rate']}%")
        print(f"  📌 Average Pick Rate: {summary['avg_pick_rate']}%")
        print(f"  🚫 Average Ban Rate: {summary['avg_ban_rate']}%")
        print(f"  🎯 Most Popular Class: {summary['top_class']} ({summary['top_class_count']} champions)")
        print(f"  🎮 Most Popular Role: {summary['top_role']} ({summary['top_role_count']} champions)")
    except Exception as e:
        print_error(f"Failed to fetch stats summary: {e}")
    
    # Step 5: CRUD API Demo (mirrors test_api.py tests)
    print_header("5. CRUD API Demo (Authenticated)")
    auth_headers = {"Authorization": f"Bearer {token}"}
    
    # 5a. Create a champion
    print("\n  📝 Creating a new champion...")
    try:
        new_champion = {
            "name": "DemoChampion",
            "champion_class": "Mage",
            "role": "MID",
            "tier": "S",
            "score": 88.5,
            "win_rate": 51.2,
        }
        response = client.post(
            f"{API_URL}/champions/",
            json=new_champion,
            headers=auth_headers,
        )
        response.raise_for_status()
        created = response.json()
        champion_id = created["id"]
        print_success(f"Created champion: {created['name']} (ID: {champion_id})")
        print(f"    Role: {created['role']}, Tier: {created['tier']}, Win Rate: {created['win_rate']}%")
    except Exception as e:
        print_error(f"Failed to create champion: {e}")
        champion_id = None
    
    # 5b. Read the champion back
    if champion_id:
        print("\n  🔍 Reading champion by ID...")
        try:
            response = client.get(f"{API_URL}/champions/{champion_id}")
            response.raise_for_status()
            fetched = response.json()
            print_success(f"Retrieved champion: {fetched['name']}")
        except Exception as e:
            print_error(f"Failed to read champion: {e}")
    
    # 5c. Update the champion
    if champion_id:
        print("\n  ✏️ Updating champion...")
        try:
            response = client.put(
                f"{API_URL}/champions/{champion_id}",
                json={"name": "UpdatedDemoChamp", "win_rate": 55.0},
                headers=auth_headers,
            )
            response.raise_for_status()
            updated = response.json()
            print_success(f"Updated champion: {updated['name']} (Win Rate: {updated['win_rate']}%)")
        except Exception as e:
            print_error(f"Failed to update champion: {e}")
    
    # 5d. Delete the champion
    if champion_id:
        print("\n  🗑️ Deleting champion...")
        try:
            response = client.delete(
                f"{API_URL}/champions/{champion_id}",
                headers=auth_headers,
            )
            response.raise_for_status()
            print_success("Successfully deleted champion")
            
            # Verify deletion
            verify_response = client.get(f"{API_URL}/champions/{champion_id}")
            if verify_response.status_code == 404:
                print_success("Verified: Champion no longer exists (404)")
        except Exception as e:
            print_error(f"Failed to delete champion: {e}")
    
    # 5e. Error handling demo
    print("\n  ⚠️ Testing error handling...")
    try:
        response = client.get(f"{API_URL}/champions/999999")
        if response.status_code == 404:
            print_success("Correctly received 404 for non-existent champion")
    except Exception as e:
        print_error(f"Error handling test failed: {e}")
    
    # 5f. Validation demo
    print("\n  🔒 Testing validation (name too long)...")
    try:
        huge_name = "a" * 101  # 101 characters, limit is 100
        response = client.post(
            f"{API_URL}/champions/",
            json={
                "name": huge_name,
                "champion_class": "Fighter",
                "role": "TOP",
                "tier": "B",
                "score": 50.0,
                "win_rate": 50.0,
            },
            headers=auth_headers,
        )
        if response.status_code == 422:
            print_success("Correctly received 422 for validation error")
    except Exception as e:
        print_error(f"Validation test failed: {e}")
    
    # Step 6: Chat Simulation
    print_header("6. AI Chat Microservice")
    try:
        chat_payload = {
            "champion": "Jinx",
            "message": "Hello Jinx!"
        }
        response = client.post(f"{API_URL}/chat/", json=chat_payload)
        response.raise_for_status()
        chat_response = response.json()
        print_success("Successfully communicated with AI Chat service")
        print(f'\n  User: "{chat_payload["message"]}"')
        print(f'  Jinx: "{chat_response["response"]}"')
    except Exception as e:
        print_error(f"Chat simulation failed: {e}")
    
    # Step 6: Wrap Up
    print_header("Demo Complete!")
    print("\n✅ All features demonstrated successfully!")
    print("\n📚 Additional Resources:")
    print(f"  • Swagger UI: {BASE_URL}/docs")
    print(f"  • Frontend: http://localhost:5173")
    print(f"  • Health Check: {API_URL}/health")
    print("\n🧪 Run Tests:")
    print("  docker compose run --rm backend pytest")
    print("\n📝 Documentation:")
    print("  • docs/EX3-notes.md")
    print("  • docs/runbooks/compose.md")
    print("\n" + "=" * 60 + "\n")


if __name__ == "__main__":
    main()
