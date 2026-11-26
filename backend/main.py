"""
CineMatch AI - FastAPI Backend Service
High-performance REST API serving Cosine Similarity movie recommendations,
TMDB 5000 metadata catalog, and SQLite persistent watchlists.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database.database import engine, Base
from backend.services.recommender import recommender_service
from backend.routers import movies, recommendations, watchlist
from backend.schemas.movie import HealthResponse

# Create SQLite tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CineMatch AI API",
    description="Production-grade REST API powering the CineMatch AI Movie Discovery Platform.",
    version="2.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(movies.router)
app.include_router(recommendations.router)
app.include_router(watchlist.router)

@app.get("/api/health", response_model=HealthResponse, tags=["Health"])
def health_check():
    """Health check endpoint confirming model status and catalog size."""
    return HealthResponse(
        status="healthy",
        catalog_size=recommender_service.get_catalog_size(),
        model_loaded=recommender_service.is_loaded,
        version="2.0.0"
    )

@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to CineMatch AI API",
        "docs": "/api/docs",
        "health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
