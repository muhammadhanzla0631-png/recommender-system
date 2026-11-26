from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from backend.database.database import Base

class WatchlistMovie(Base):
    __tablename__ = "watchlist"

    id = Column(Integer, primary_key=True, index=True)
    movie_id = Column(Integer, unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    poster_path = Column(String(500), nullable=True)
    backdrop_path = Column(String(500), nullable=True)
    vote_average = Column(Float, default=0.0)
    release_year = Column(String(10), nullable=True)
    genres = Column(String(255), nullable=True)
    overview = Column(Text, nullable=True)
    added_at = Column(DateTime, default=datetime.utcnow)
