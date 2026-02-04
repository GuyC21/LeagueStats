import csv
import logging
import os
from sqlmodel import Session, select
from app.db.session import engine, create_db_and_tables
from app.models.user import User
from app.models.champion import Champion
from app.core.security import get_password_hash

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

CSV_FILE_PATH = os.path.join(os.path.dirname(__file__), "../data/stats.csv")


def clean_pct(value: str) -> float | None:
    """
    Converts string percentages (e.g., '51.76%') to float (51.76).
    Returns None if empty or invalid.
    """
    if not value:
        return None
    try:
        return float(value.replace("%", "").strip())
    except ValueError:
        return None


def seed_db():
    """
    Reads the League of Legends stats CSV and populates the database.
    Checks for (Name, Role) duplicates to prevent re-seeding the same data.
    """
    create_db_and_tables()

    with Session(engine) as session:
        # 1. Create Default Superuser if not exists
        user = session.exec(select(User).where(User.email == "admin@example.com")).first()
        if not user:
            user = User(
                email="admin@example.com",
                hashed_password=get_password_hash("admin"),
                is_superuser=True,
            )
            session.add(user)
            session.commit()
            logger.info("Created default superuser: admin@example.com / admin")
        else:
            logger.info("Superuser already exists.")

        logger.info(f"Checking for new champions from {CSV_FILE_PATH}...")

        if not os.path.exists(CSV_FILE_PATH):
            logger.error(f"CSV file not found at {CSV_FILE_PATH}")
            return

        # We use (name, role) because a champion can appear multiple times (e.g., Yasuo Mid, Yasuo Top)
        existing_champions = session.exec(select(Champion.name, Champion.role)).all()
        existing_set = {(name, role) for name, role in existing_champions}

        logger.info(f"Found {len(existing_set)} existing champion stats in database.")

        count_added = 0
        try:
            with open(CSV_FILE_PATH, encoding="utf-8") as f:
                reader = csv.DictReader(f, delimiter=";")

                for row in reader:
                    name = row["Name"]
                    role = row["Role"]

                    # 2. Check if this specific Champion+Role combo already exists
                    if (name, role) in existing_set:
                        continue

                    try:
                        champion = Champion(
                            name=name,
                            champion_class=row["Class"],
                            role=role,
                            tier=row["Tier"],
                            score=float(row["Score"]),
                            trend=float(row["Trend"]),
                            win_rate=clean_pct(row["Win %"]),
                            role_rate=clean_pct(row["Role %"]),
                            pick_rate=clean_pct(row["Pick %"]),
                            ban_rate=clean_pct(row["Ban %"]),
                            kda=float(row["KDA"]),
                        )
                        session.add(champion)

                        # Add to set so we don't add duplicates from the CSV itself
                        existing_set.add((name, role))
                        count_added += 1

                        if count_added % 1000 == 0:
                            session.commit()
                            logger.info(f"Processed {count_added} new champions...")

                    except Exception as e:
                        logger.warning(
                            f"Skipping row for {name} ({role}) due to error: {e}"
                        )

                session.commit()

                if count_added == 0:
                    logger.info("No new champion stats found. Database is up to date.")
                else:
                    logger.info(f"Successfully added {count_added} new champion stats!")

        except Exception as e:
            logger.error(f"Failed to read CSV file: {e}")


if __name__ == "__main__":
    seed_db()
