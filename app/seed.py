import csv
import json
import logging
import os
from sqlmodel import Session, select
from app.db.session import engine, create_db_and_tables
from app.models import Movie

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

CSV_FILE_PATH = os.path.join(os.path.dirname(__file__), "../data/tmdb_5000_movies.csv")

def parse_genre(json_str: str) -> str:
    try:
        genres = json.loads(json_str)
        if isinstance(genres, list) and len(genres) > 0:
            return genres[0].get("name", "Unknown")
    except json.JSONDecodeError:
        pass
    return "Unknown"

def parse_year(date_str: str) -> int | None:
    if not date_str:
        return None
    try:
        return int(date_str.split("-")[0])
    except (ValueError, IndexError):
        return None

def create_movies():
    create_db_and_tables()
    
    with Session(engine) as session:
        logger.info(f"Checking for new movies from {CSV_FILE_PATH}...")
        
        if not os.path.exists(CSV_FILE_PATH):
            logger.error(f"CSV file not found at {CSV_FILE_PATH}")
            return

        # 1. OPTIMIZATION: Load all existing (title, year) pairs into memory
        # This prevents us from doing 5000 database queries (one per row)
        existing_movies = session.exec(select(Movie.title, Movie.year)).all()
        # Create a set for O(1) fast lookup: {("Avatar", 2009), ("Titanic", 1997)}
        existing_set = {(title, year) for title, year in existing_movies}
        
        logger.info(f"Found {len(existing_set)} existing movies in database.")

        count_added = 0
        try:
            with open(CSV_FILE_PATH, encoding="utf-8") as f:
                reader = csv.DictReader(f)
                
                for row in reader:
                    title = row["title"]
                    year = parse_year(row["release_date"])
                    
                    # 2. THE CHECK: Only add if this specific combo doesn't exist
                    if (title, year) in existing_set:
                        continue
                    
                    try:
                        movie = Movie(
                            title=title,
                            overview=row["overview"],
                            year=year,
                            rating=float(row["vote_average"]),
                            genre=parse_genre(row["genres"])
                        )
                        session.add(movie)
                        
                        # Add to set so we don't add duplicates from the CSV itself
                        existing_set.add((title, year)) 
                        count_added += 1
                        
                        # Commit every 1000 items to save memory
                        if count_added % 1000 == 0:
                            session.commit()
                            logger.info(f"Processed {count_added} new movies...")
                            
                    except Exception as e:
                        logger.warning(f"Skipping row due to error: {e}")

                session.commit()
                
                if count_added == 0:
                    logger.info("No new movies found. Database is up to date.")
                else:
                    logger.info(f"Successfully added {count_added} new movies!")
                
        except Exception as e:
            logger.error(f"Failed to read CSV file: {e}")

if __name__ == "__main__":
    create_movies()