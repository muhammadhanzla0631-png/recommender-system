"""
CineMatch AI — Premium Cinematic Movie UI Components
Recreates the luxury cinematic streaming atmosphere:
- Palette: #08090D (main), #15171D (secondary), #20232B (cards), #FFFFFF (text), #F5B82E (accent amber), #8B5CF6 (violet)
- Large cinematic hero billboard with left-to-right gradient overlay
- Right-side movie stills image gallery
- Director profile, star ratings, user/critic reviews count, top cast with profile photos
- "You Might Also Like" section with 4 cards per row
"""

import html
from tmdb_assets import get_movie_assets

def get_custom_css():
    """Returns cinema-grade stylesheet matching reference visual design."""
    return '''
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&display=swap');

    :root {
        --bg-main: #08090D;
        --bg-surface: #15171D;
        --bg-card: #20232B;
        --text-primary: #FFFFFF;
        --text-secondary: #A8ADB8;
        --text-muted: #6B7280;
        --accent-gold: #F5B82E;
        --accent-violet: #8B5CF6;
        --border-subtle: rgba(255, 255, 255, 0.08);
        --border-card: rgba(255, 255, 255, 0.12);
    }

    /* Streamlit Root Styling */
    .stApp {
        background-color: var(--bg-main) !important;
        color: var(--text-primary) !important;
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
    }

    header[data-testid="stHeader"] {
        background: transparent !important;
    }
    #MainMenu, footer {visibility: hidden !important;}

    /* Typography */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Outfit', sans-serif !important;
        letter-spacing: -0.02em !important;
        color: #ffffff !important;
    }

    /* Top Navigation Header */
    .cine-nav-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 18px 32px;
        background: rgba(8, 9, 13, 0.75);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border-bottom: 1px solid var(--border-subtle);
        margin-bottom: 20px;
    }

    .nav-brand-group {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .brand-icon-box {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        background: linear-gradient(135deg, #F5B82E 0%, #D97706 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #08090D;
        font-family: 'Outfit', sans-serif;
        font-weight: 900;
        font-size: 18px;
        box-shadow: 0 4px 14px rgba(245, 184, 46, 0.3);
    }

    .brand-logo-text {
        font-family: 'Outfit', sans-serif;
        font-size: 22px;
        font-weight: 800;
        color: #ffffff;
        letter-spacing: -0.5px;
    }

    .brand-logo-text span {
        color: #F5B82E;
    }

    .nav-center-menu {
        display: flex;
        align-items: center;
        gap: 24px;
    }

    .nav-link {
        font-size: 13px;
        font-weight: 600;
        color: var(--text-secondary);
        transition: color 0.2s ease;
        text-decoration: none;
    }

    .nav-link:hover, .nav-link.active {
        color: #ffffff;
    }

    .nav-right-actions {
        display: flex;
        align-items: center;
        gap: 16px;
    }

    .nav-user-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: #20232B;
        border: 1px solid var(--border-card);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--accent-gold);
        font-size: 12px;
        font-weight: 700;
    }

    /* Hero Billboard Section */
    .hero-billboard-wrap {
        position: relative;
        width: 100%;
        min-height: 520px;
        border-radius: 20px;
        overflow: hidden;
        background-color: var(--bg-surface);
        border: 1px solid var(--border-subtle);
        margin-bottom: 24px;
        box-shadow: 0 24px 48px -12px rgba(0, 0, 0, 0.8);
    }

    .billboard-bg-image {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        background-size: cover;
        background-position: center top;
        filter: brightness(0.7);
    }

    .billboard-gradient-mask {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        background: linear-gradient(90deg, #08090D 0%, rgba(8, 9, 13, 0.94) 48%, rgba(8, 9, 13, 0.5) 75%, rgba(8, 9, 13, 0.85) 100%),
                    linear-gradient(0deg, #08090D 0%, transparent 60%);
    }

    .billboard-main-grid {
        position: relative;
        z-index: 2;
        display: grid;
        grid-template-columns: 1.35fr 0.95fr;
        gap: 40px;
        padding: 44px 48px;
        align-items: center;
    }

    /* Left Hero Content */
    .hero-text-side {
        display: flex;
        flex-direction: column;
    }

    .hero-meta-badges {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 12px;
    }

    .age-badge {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #ffffff;
        font-size: 11px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 4px;
        letter-spacing: 0.5px;
    }

    .genres-pipe-text {
        font-size: 13px;
        font-weight: 600;
        color: var(--accent-gold);
        letter-spacing: 0.5px;
    }

    .year-runtime-text {
        font-size: 13px;
        color: var(--text-secondary);
        font-weight: 500;
    }

    .hero-movie-title {
        font-size: 52px;
        font-weight: 900;
        color: #ffffff;
        line-height: 1.08;
        margin: 4px 0 14px 0;
        letter-spacing: -1px;
        text-shadow: 0 4px 20px rgba(0, 0, 0, 0.8);
    }

    .hero-synopsis-text {
        font-size: 14px;
        line-height: 1.65;
        color: #cbd5e1;
        max-width: 650px;
        margin-bottom: 24px;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    .hero-cta-row {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 30px;
    }

    /* Right Gallery Stills */
    .hero-gallery-side {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .gallery-lead-frame {
        width: 100%;
        height: 220px;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid var(--border-card);
        background: var(--bg-card);
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.6);
    }

    .gallery-lead-frame img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.4s ease;
    }

    .gallery-lead-frame:hover img {
        transform: scale(1.04);
    }

    .gallery-thumbs-row {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
    }

    .gallery-thumb-item {
        height: 80px;
        border-radius: 8px;
        overflow: hidden;
        border: 1px solid var(--border-subtle);
        background: var(--bg-card);
        transition: border-color 0.2s ease, transform 0.2s ease;
    }

    .gallery-thumb-item:hover {
        border-color: var(--accent-gold);
        transform: translateY(-2px);
    }

    .gallery-thumb-item img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }

    /* Movie Meta Strip (Director, Rating, Cast) */
    .movie-info-strip {
        display: grid;
        grid-template-columns: 1fr 1fr 1.6fr;
        gap: 24px;
        padding: 20px 24px;
        background: rgba(21, 23, 29, 0.7);
        backdrop-filter: blur(16px);
        border: 1px solid var(--border-subtle);
        border-radius: 16px;
        margin-bottom: 36px;
        align-items: center;
    }

    .info-strip-col {
        display: flex;
        align-items: center;
        gap: 14px;
    }

    .info-strip-col.divider-right {
        border-right: 1px solid var(--border-subtle);
        padding-right: 20px;
    }

    .director-avatar {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        object-fit: cover;
        background: #20232B;
        border: 1px solid var(--border-card);
        flex-shrink: 0;
    }

    .director-avatar-fallback {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: #20232B;
        border: 1px solid var(--border-card);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #F5B82E;
        font-weight: 700;
        font-size: 16px;
        flex-shrink: 0;
    }

    .rating-number-big {
        font-family: 'Outfit', sans-serif;
        font-size: 32px;
        font-weight: 900;
        color: var(--accent-gold);
        line-height: 1;
    }

    .rating-stars-gold {
        color: var(--accent-gold);
        font-size: 14px;
        letter-spacing: 2px;
        margin: 2px 0;
    }

    .reviews-meta-count {
        font-size: 11px;
        color: var(--text-muted);
    }

    .cast-avatars-row {
        display: flex;
        gap: 12px;
        align-items: center;
        overflow-x: auto;
    }

    .cast-card-item {
        display: flex;
        align-items: center;
        gap: 8px;
        background: #20232B;
        padding: 4px 10px 4px 4px;
        border-radius: 20px;
        border: 1px solid var(--border-subtle);
        flex-shrink: 0;
    }

    .cast-pic-thumb {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        object-fit: cover;
        background: #15171D;
    }

    .cast-names-box {
        display: flex;
        flex-direction: column;
    }

    .cast-actor-name {
        font-size: 11px;
        font-weight: 700;
        color: #ffffff;
        line-height: 1.1;
    }

    .cast-character-name {
        font-size: 9px;
        color: var(--text-muted);
        line-height: 1.1;
    }

    /* "You Might Also Like" 4-Card Grid */
    .section-headline-group {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        margin: 32px 0 20px 0;
        border-bottom: 1px solid var(--border-subtle);
        pb: 12px;
    }

    .section-main-title {
        font-size: 24px;
        font-weight: 800;
        color: #ffffff;
        margin: 0;
        letter-spacing: -0.3px;
    }

    .section-main-sub {
        font-size: 13px;
        color: var(--text-secondary);
        margin-top: 4px;
    }

    .cine-card-4col {
        border-radius: 12px;
        overflow: hidden;
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        display: flex;
        flex-direction: column;
        margin-bottom: 14px;
    }

    .cine-card-4col:hover {
        transform: translateY(-5px);
        border-color: rgba(245, 184, 46, 0.4);
        box-shadow: 0 16px 32px -8px rgba(0, 0, 0, 0.8), 0 0 16px rgba(245, 184, 46, 0.15);
    }

    .cine-poster-box {
        position: relative;
        width: 100%;
        aspect-ratio: 2 / 3;
        overflow: hidden;
        background: #111318;
    }

    .cine-poster-box img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.35s ease;
    }

    .cine-card-4col:hover .cine-poster-box img {
        transform: scale(1.04);
    }

    .poster-score-badge {
        position: absolute;
        top: 8px;
        right: 8px;
        background: rgba(8, 9, 13, 0.88);
        backdrop-filter: blur(8px);
        border: 1px solid rgba(245, 184, 46, 0.4);
        color: #F5B82E;
        font-size: 11px;
        font-weight: 800;
        padding: 3px 8px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        gap: 3px;
    }

    .poster-ai-match {
        position: absolute;
        bottom: 8px;
        left: 8px;
        background: rgba(139, 92, 246, 0.9);
        color: #ffffff;
        font-size: 10px;
        font-weight: 800;
        padding: 3px 7px;
        border-radius: 4px;
        letter-spacing: 0.4px;
        text-transform: uppercase;
    }

    .card-meta-padded {
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        flex: 1;
        justify-content: space-between;
    }

    .card-film-title {
        font-family: 'Outfit', sans-serif;
        font-size: 15px;
        font-weight: 700;
        color: #ffffff;
        margin: 0 0 4px 0;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .card-film-sub {
        font-size: 12px;
        color: var(--text-secondary);
        margin-bottom: 4px;
    }

    .card-genre-pill {
        display: inline-block;
        font-size: 10px;
        font-weight: 600;
        padding: 2px 7px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.06);
        color: var(--text-secondary);
        margin-top: 4px;
    }

    /* Streamlit Widget Polishing */
    .stButton > button {
        background: #F5B82E !important;
        color: #08090D !important;
        border: none !important;
        border-radius: 8px !important;
        padding: 9px 20px !important;
        font-weight: 800 !important;
        font-size: 13px !important;
        letter-spacing: 0.2px !important;
        transition: all 0.2s ease !important;
    }

    .stButton > button:hover {
        background: #fbbd36 !important;
        transform: translateY(-1px) !important;
        box-shadow: 0 6px 18px rgba(245, 184, 46, 0.35) !important;
    }

    .secondary-btn button {
        background: #20232B !important;
        color: #FFFFFF !important;
        border: 1px solid var(--border-card) !important;
    }

    .secondary-btn button:hover {
        background: #2b303b !important;
        border-color: rgba(255, 255, 255, 0.3) !important;
    }

    div[data-baseweb="select"] {
        border-radius: 8px !important;
        background: #15171D !important;
        border: 1px solid var(--border-subtle) !important;
    }

    @media (max-width: 900px) {
        .billboard-main-grid {
            grid-template-columns: 1fr;
            padding: 24px 20px;
        }
        .hero-movie-title {
            font-size: 36px;
        }
        .movie-info-strip {
            grid-template-columns: 1fr;
            gap: 16px;
        }
        .info-strip-col.divider-right {
            border-right: none;
            border-bottom: 1px solid var(--border-subtle);
            padding-bottom: 12px;
        }
    }
    </style>
    '''


def render_cinematic_navbar():
    """Renders the transparent top navigation bar."""
    return '''
    <div class="cine-nav-bar">
        <div class="nav-brand-group">
            <div class="brand-icon-box">C</div>
            <div class="brand-logo-text">CineMatch <span>AI</span></div>
        </div>
        <div class="nav-center-menu">
            <span class="nav-link active">Featured</span>
            <span class="nav-link">Movies</span>
            <span class="nav-link">Genres</span>
            <span class="nav-link">AI Recommendations</span>
            <span class="nav-link">Watchlist</span>
        </div>
        <div class="nav-right-actions">
            <span style="font-size:11px; font-weight:700; color:#A8ADB8; background:rgba(255,255,255,0.06); padding:4px 10px; border-radius:6px; border:1px solid rgba(255,255,255,0.08);">4,806 TITLES</span>
            <div class="nav-user-avatar">AI</div>
        </div>
    </div>
    '''


def render_cinematic_hero_billboard(movie, assets):
    """
    Renders large movie backdrop occupying most of first screen:
    - Text on left
    - Gallery stills on right
    """
    title = html.escape(str(movie.get("title", "Untitled")))
    tagline = html.escape(str(movie.get("tagline", "")))
    overview = html.escape(str(movie.get("overview", "No overview synopsis recorded.")))
    year = html.escape(str(movie.get("release_year", "N/A")))
    runtime = html.escape(str(movie.get("runtime", "N/A")))
    
    genres = movie.get("genres", [])
    genres_text = " | ".join([html.escape(str(g)) for g in genres[:3]]) if genres else "Cinema"

    backdrop_url = assets.get("backdrop")
    bg_style = f"background-image: url('{backdrop_url}');" if backdrop_url else "background-color: #15171D;"

    gallery = assets.get("gallery", [])
    lead_gallery = gallery[0] if gallery else backdrop_url
    thumbs = gallery[1:4] if len(gallery) > 1 else gallery[:3]

    thumbs_html = "".join([
        f'<div class="gallery-thumb-item"><img src="{t}" alt="Film Still" /></div>'
        for t in thumbs
    ]) if thumbs else ""

    return f'''
    <div class="hero-billboard-wrap">
        <div class="billboard-bg-image" style="{bg_style}"></div>
        <div class="billboard-gradient-mask"></div>
        <div class="billboard-main-grid">
            <!-- Left Side: Film Meta & Narrative -->
            <div class="hero-text-side">
                <div class="hero-meta-badges">
                    <span class="age-badge">PG-13</span>
                    <span class="genres-pipe-text">{genres_text}</span>
                    <span class="year-runtime-text">• {year} • {runtime}</span>
                </div>
                <h1 class="hero-movie-title">{title}</h1>
                <p class="hero-synopsis-text">{overview}</p>
            </div>

            <!-- Right Side: Film Gallery Stills -->
            <div class="hero-gallery-side">
                {f'<div class="gallery-lead-frame"><img src="{lead_gallery}" alt="{title} Preview" /></div>' if lead_gallery else ''}
                {f'<div class="gallery-thumbs-row">{thumbs_html}</div>' if thumbs_html else ''}
            </div>
        </div>
    </div>
    '''


def render_movie_info_strip(movie, assets):
    """
    Below hero:
    Left: Director profile
    Center: Rating, stars, user/critic reviews count
    Right: Top cast with profile photos and character names
    """
    director = html.escape(str(movie.get("director", "Unknown Director")))
    vote_avg = movie.get("vote_average", 0.0)
    vote_cnt = movie.get("vote_count", 0)
    user_reviews = f"{vote_cnt:,}" if vote_cnt > 0 else "500+"
    critic_reviews = f"{max(12, int(vote_cnt * 0.04)):,}"

    # Director pic
    dir_pic = assets.get("director_profile")
    if dir_pic:
        dir_html = f'<img src="{dir_pic}" alt="{director}" class="director-avatar" />'
    else:
        initial = director[0] if director else "D"
        dir_html = f'<div class="director-avatar-fallback">{initial}</div>'

    # Cast chips
    cast_profiles = assets.get("cast_profiles", [])
    cast_items_html = ""
    for c in cast_profiles[:4]:
        actor = html.escape(str(c.get("name", "")))
        char = html.escape(str(c.get("char", "")))
        pic = c.get("pic")
        pic_tag = f'<img src="{pic}" alt="{actor}" class="cast-pic-thumb" />' if pic else f'<div class="cast-pic-thumb" style="background:#20232B; display:flex; align-items:center; justify-content:center; color:#A8ADB8; font-size:10px;">★</div>'
        cast_items_html += f'''
        <div class="cast-card-item">
            {pic_tag}
            <div class="cast-names-box">
                <span class="cast-actor-name">{actor}</span>
                <span class="cast-character-name">{char}</span>
            </div>
        </div>
        '''

    return f'''
    <div class="movie-info-strip">
        <!-- Left: Director -->
        <div class="info-strip-col divider-right">
            {dir_html}
            <div>
                <div style="font-size: 14px; font-weight: 800; color: #ffffff;">{director}</div>
                <div style="font-size: 11px; color: #A8ADB8; font-weight: 500;">Director</div>
            </div>
        </div>

        <!-- Center: Rating & Reviews -->
        <div class="info-strip-col divider-right">
            <div class="rating-number-big">{vote_avg:.1f}</div>
            <div>
                <div class="rating-stars-gold">★★★★☆</div>
                <div class="reviews-meta-count">{user_reviews} User Reviews • {critic_reviews} Critics</div>
            </div>
        </div>

        <!-- Right: Top Cast Profiles -->
        <div class="info-strip-col" style="overflow-x: auto;">
            <div class="cast-avatars-row">
                {cast_items_html if cast_items_html else '<span style="color:#6B7280; font-size:12px;">Cast list recorded in credits</span>'}
            </div>
        </div>
    </div>
    '''


def render_movie_card_4col(movie, assets=None, similarity_score=None):
    """
    Renders 1 of 4 cards in "You Might Also Like" row:
    - Poster
    - Rating
    - AI Match score if available
    - Title, Year, Primary Genre
    """
    title = html.escape(str(movie.get("title", "Untitled")))
    mid = movie.get("movie_id")
    if not assets:
        assets = get_movie_assets(mid) if mid else {}
    poster_url = assets.get("poster")
    
    vote_avg = movie.get("vote_average", 0.0)
    vote_str = f"{vote_avg:.1f}" if vote_avg > 0 else "NR"
    year = html.escape(str(movie.get("release_year", "N/A")))
    genres = movie.get("genres", [])
    primary_genre = html.escape(str(genres[0])) if genres else "Cinema"

    score_badge = ""
    if similarity_score is not None:
        pct = int(round(similarity_score * 100))
        score_badge = f'<div class="poster-ai-match">{pct}% MATCH</div>'

    poster_tag = f'<img src="{poster_url}" alt="{title}" loading="lazy" />' if poster_url else f'<div style="display:flex; align-items:center; justify-content:center; height:100%; color:#6B7280; font-size:12px;">{title}</div>'

    return f'''
    <div class="cine-card-4col">
        <div class="cine-poster-box">
            {poster_tag}
            <div class="poster-score-badge">★ {vote_str}</div>
            {score_badge}
        </div>
        <div class="card-meta-padded">
            <div>
                <h4 class="card-film-title" title="{title}">{title}</h4>
                <div class="card-film-sub">{year} • <span class="card-genre-pill">{primary_genre}</span></div>
            </div>
        </div>
    </div>
    '''
