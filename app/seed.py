import logging
from sqlmodel import Session, select
from app.db.session import engine, create_db_and_tables  
from app.models import Movie

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_movies():
    create_db_and_tables()
    
    with Session(engine) as session:
        # Check if we already have data to avoid duplicates
        existing_movies = session.exec(select(Movie)).first()
        if existing_movies:
            logger.info("Database already seeded.")
            return

        logger.info("Seeding database with initial movies...")
        
        movies = [
            Movie(title="Inception", year=2010, rating=8.8, genre="Sci-Fi", overview="A thief who steals corporate secrets through the use of dream-sharing technology."),
            Movie(title="The Matrix", year=1999, rating=8.7, genre="Sci-Fi", overview="A computer hacker learns from mysterious rebels about the true nature of his reality."),
            Movie(title="Interstellar", year=2014, rating=8.6, genre="Sci-Fi", overview="A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival."),
            Movie(title="The Dark Knight", year=2008, rating=9.0, genre="Action", overview="When the menace known as the Joker wreaks havoc and chaos on the people of Gotham."),
            Movie(title="Pulp Fiction", year=1994, rating=8.9, genre="Crime", overview="The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine.")
        ]
        
        for movie in movies:
            session.add(movie)
        
        session.commit()
        logger.info("Database seeded successfully!")

if __name__ == "__main__":
    create_movies()