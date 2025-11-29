import csv
import json
import logging
import os
from sqlmodel import Session, select
from app.db.session import engine, create_db_and_tables
from app.models import Movie

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Correct path to the CSV file
CSV_FILE_PATH = os.path.join(os.path.dirname(__file__), "../data/tmdb_5000_movies.csv")

def parse_genre(json_str: str) -> str:
    """Parses the JSON string from the CSV to extract the first genre name."""
    try:
        genres = json.loads(json_str)
        if isinstance(genres, list) and len(genres) > 0:
            return genres[0].get("name", "Unknown")
    except json.JSONDecodeError:
        pass
    return "Unknown"

def parse_year(date_str: str) -> int | None:
    """Extracts the year from a date string (YYYY-MM-DD)."""
    if not date_str:
        return None
    try:
        # Assuming format is YYYY-MM-DD
        return int(date_str.split("-")[0])
    except (ValueError, IndexError):
        return None

def create_movies():
    create_db_and_tables()
    
    with Session(engine) as session:
        # 1. Check if DB is already seeded
        if session.exec(select(Movie)).first():
            logger.info("Database already seeded. Skipping.")
            return

        logger.info(f"Seeding database from {CSV_FILE_PATH}...")
        
        if not os.path.exists(CSV_FILE_PATH):
            logger.error(f"CSV file not found at {CSV_FILE_PATH}")
            return

        count = 0
        try:
            with open(CSV_FILE_PATH, encoding="utf-8") as f:
                reader = csv.DictReader(f)
                
                for row in reader:
                    try:
                        movie = Movie(
                            title=row["title"],
                            overview=row["overview"],
                            year=parse_year(row["release_date"]),
                            rating=float(row["vote_average"]),
                            genre=parse_genre(row["genres"])
                        )
                        session.add(movie)
                        count += 1
                        
                        # Commit in batches of 100 to be memory efficient
                        if count % 100 == 0:
                            session.commit()
                            
                    except Exception as e:
                        logger.warning(f"Skipping row due to error: {e}")

                # Final commit for remaining items
                session.commit()
                logger.info(f"Successfully seeded {count} movies from CSV!")
                
        except Exception as e:
            logger.error(f"Failed to read CSV file: {e}")

if __name__ == "__main__":
    create_movies()