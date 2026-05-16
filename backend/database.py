import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Get the database URL from the environment variable or use a fallback for local testing
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://admin:password@localhost:5432/monitoring_db")

# Create the SQLAlchemy engine
engine = create_engine(DATABASE_URL)

# Create a session local class for database sessions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for the SQLAlchemy models
Base = declarative_base()

# Dependency to get the database session in FastAPI routes
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
