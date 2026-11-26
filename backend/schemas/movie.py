from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field

class MovieBase(BaseModel):
    movie_id: int
    title: str
    genres: List[str] = []
    release_year: Optional[str] = "N/A"
    runtime: Optional[str] = "N/A"
    vote_average: float = 0.0
    vote_count: int = 0
    popularity: float = 0.0
    poster_url: Optional[str] = None
    backdrop_url: Optional[str] = None
    director: Optional[str] = "Unknown"

class MovieSummary(MovieBase):
    overview: Optional[str] = ""

class MovieDetail(MovieBase):
    overview: Optional[str] = ""
    tagline: Optional[str] = ""
    cast: List[str] = []
    keywords: List[str] = []
    budget: int = 0
    revenue: int = 0
    trailer_url: Optional[str] = None

class RecommendationItem(MovieBase):
    overview: Optional[str] = ""
    similarity_score: float = Field(..., description="Cosine similarity score (0.0 to 1.0)")
    match_percentage: int = Field(..., description="Similarity expressed as percentage (0 to 100%)")

class PaginatedMovies(BaseModel):
    items: List[MovieSummary]
    total: int
    page: int
    limit: int
    total_pages: int

class WatchlistCreate(BaseModel):
    movie_id: int
    title: str
    poster_path: Optional[str] = None
    backdrop_path: Optional[str] = None
    vote_average: float = 0.0
    release_year: Optional[str] = "N/A"
    genres: Optional[str] = ""
    overview: Optional[str] = ""

class WatchlistResponse(WatchlistCreate):
    id: int
    added_at: datetime

    class Config:
        from_attributes = True

class HealthResponse(BaseModel):
    status: str
    catalog_size: int
    model_loaded: bool
    version: str = "2.0.0"
