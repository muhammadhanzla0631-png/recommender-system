from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.orm import Session
from backend.database.database import get_db
from backend.database.models import WatchlistMovie
from backend.schemas.movie import WatchlistCreate, WatchlistResponse

router = APIRouter(prefix="/api/watchlist", tags=["Watchlist"])

@router.get("", response_model=List[WatchlistResponse])
def get_watchlist(db: Session = Depends(get_db)):
    """Retrieves all movies saved in user watchlist."""
    items = db.query(WatchlistMovie).order_by(WatchlistMovie.added_at.desc()).all()
    return items

@router.post("", response_model=WatchlistResponse)
def add_to_watchlist(movie: WatchlistCreate, db: Session = Depends(get_db)):
    """Adds a movie to the user's persistent SQLite watchlist."""
    existing = db.query(WatchlistMovie).filter(WatchlistMovie.movie_id == movie.movie_id).first()
    if existing:
        return existing

    new_item = WatchlistMovie(
        movie_id=movie.movie_id,
        title=movie.title,
        poster_path=movie.poster_path,
        backdrop_path=movie.backdrop_path,
        vote_average=movie.vote_average,
        release_year=movie.release_year,
        genres=movie.genres,
        overview=movie.overview
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item

@router.delete("/{movie_id}")
def remove_from_watchlist(movie_id: int, db: Session = Depends(get_db)):
    """Removes a movie from the watchlist by movie ID."""
    item = db.query(WatchlistMovie).filter(WatchlistMovie.movie_id == movie_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Movie not found in watchlist")
    db.delete(item)
    db.commit()
    return {"message": f"Movie {movie_id} removed from watchlist", "movie_id": movie_id}

@router.get("/check/{movie_id}")
def check_watchlist(movie_id: int, db: Session = Depends(get_db)):
    """Checks whether a movie ID is currently saved in the watchlist."""
    item = db.query(WatchlistMovie).filter(WatchlistMovie.movie_id == movie_id).first()
    return {"in_watchlist": item is not None}
