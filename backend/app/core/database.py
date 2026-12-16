from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Apni PostgreSQL connection string yahan daalein (username:password@localhost:5432/dbname)
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:root@localhost:5432/aetheris_mesh"

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Modern SQLAlchemy import style
Base = declarative_base()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()