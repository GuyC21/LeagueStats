import csv
import json
import typer
from sqlmodel import Session, select
from app.database import engine, create_db_and_tables
from app.models import Movie
import os

def main():
    create_db_and_tables()
    
    BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    file_path = os.path.join(BASE_DIR, "data", "tmdb_5000_movies.csv")
    print(f"Seeding data from {file_path}...")
    
    movies_to_add = []
    
    with Session(engine) as session:
        existing_ids = set(session.exec(select(Movie.id)).all())
        print(f"Found {len(existing_ids)} existing movies in DB.")

        with open(file_path, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            
            for row in reader:
                try:
                    movie_id = int(row["id"]) if row["id"] else None
                except ValueError:
                    continue
                
                if movie_id in existing_ids:
                    continue  

                
                release_date = row.get("release_date", "")
                year = None
                if release_date and len(release_date) >= 4:
                    try:
                        year = int(release_date[:4])
                    except ValueError:
                        pass

                genre_json = row.get("genres", "[]")
                primary_genre = None
                try:
                    genres = json.loads(genre_json)
                    if genres and isinstance(genres, list) and len(genres) > 0:
                        primary_genre = genres[0].get("name")
                except json.JSONDecodeError:
                    pass

                movie = Movie(
                    id=movie_id,
                    title=row["title"],
                    overview=row["overview"],
                    rating=float(row["vote_average"]) if row["vote_average"] else 0.0,
                    year=year,
                    genre=primary_genre
                )
                movies_to_add.append(movie)
        
        if movies_to_add:
            session.add_all(movies_to_add)
            session.commit()
            print(f"Successfully added {len(movies_to_add)} new movies!")
        else:
            print("No new movies to add. Database is up to date.")

if __name__ == "__main__":
    typer.run(main)