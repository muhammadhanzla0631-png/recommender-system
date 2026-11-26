"""
CineMatch AI — Premium Cinematic Movie Discovery Platform (Streamlit)
Implements the exact visual atmosphere from the reference design:
- Dark cinematic background (#08090D)
- Large movie backdrop with left-to-right gradient overlay
- Right-side movie stills image gallery
- Director profile, star ratings, reviews count, top cast with profile photos
- "You Might Also Like" 4-card recommendation row
"""

import streamlit as st
import random
from training import (
    recommend,
    new_df,
    similarity,
    get_movie_details,
    get_popular_movies,
    get_top_rated_movies,
    get_genres_list,
    get_movies_by_genre
)
from tmdb_assets import get_movie_assets
from ui_components import (
    get_custom_css,
    render_cinematic_navbar,
    render_cinematic_hero_billboard,
    render_movie_info_strip,
    render_movie_card_4col
)

# ---------------------------------------------------------
# Page Configuration
# ---------------------------------------------------------
st.set_page_config(
    page_title="CineMatch AI — Cinematic Movie Discovery",
    page_icon="🎬",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Inject Custom CSS
st.markdown(get_custom_css(), unsafe_allow_html=True)

# ---------------------------------------------------------
# Session State Initialization
# ---------------------------------------------------------
if "selected_movie" not in st.session_state:
    st.session_state.selected_movie = "The Dark Knight"

if "watchlist" not in st.session_state:
    st.session_state.watchlist = ["The Dark Knight", "Inception"]

if "active_nav_tab" not in st.session_state:
    st.session_state.active_nav_tab = "Featured"

if "selected_genre" not in st.session_state:
    st.session_state.selected_genre = "Action"


# ---------------------------------------------------------
# Modal Dialog for Official Trailer
# ---------------------------------------------------------
if hasattr(st, "dialog"):
    @st.dialog("🎬 CineMatch Cinema Player", width="large")
    def open_trailer_modal(movie, trailer_url):
        st.markdown(f"<h2 style='color:#ffffff; margin:0 0 10px 0;'>{movie.get('title')}</h2>", unsafe_allow_html=True)
        if trailer_url:
            st.video(trailer_url)
        else:
            st.info("Official video stream is currently being processed for this catalog title.")
        
        c1, c2 = st.columns([1, 1])
        with c1:
            if st.button("Select as Featured Film", key="modal_select_btn", use_container_width=True):
                st.session_state.selected_movie = movie["title"]
                st.rerun()
        with c2:
            if st.button("Close Window", key="modal_close_btn", use_container_width=True):
                st.rerun()
else:
    def open_trailer_modal(movie, trailer_url):
        pass


def select_film(title):
    """Sets movie as active reference and reruns."""
    st.session_state.selected_movie = title
    st.rerun()


# Available catalog titles
all_titles = sorted(list(new_df["title"].values))

# ---------------------------------------------------------
# Navigation Bar
# ---------------------------------------------------------
st.markdown(render_cinematic_navbar(), unsafe_allow_html=True)

nav_options = ["Featured", "Discover Movies", "Genres", "Recommendations", "My Watchlist"]
current_tab_idx = 0
if st.session_state.active_nav_tab in nav_options:
    current_tab_idx = nav_options.index(st.session_state.active_nav_tab)

selected_tab = st.radio(
    "Navigation Menu",
    options=nav_options,
    index=current_tab_idx,
    horizontal=True,
    label_visibility="collapsed",
    key="cinematic_nav_radio"
)
st.session_state.active_nav_tab = selected_tab


# =========================================================
# TAB 1: FEATURED (MAIN CINEMATIC BILLBOARD)
# =========================================================
if st.session_state.active_nav_tab in ["Featured", "Recommendations"]:
    # Quick Select & Search Bar
    s_col1, s_col2, s_col3 = st.columns([4, 1.4, 1.2])

    current_idx = 0
    if st.session_state.selected_movie in all_titles:
        current_idx = all_titles.index(st.session_state.selected_movie)

    with s_col1:
        chosen_title = st.selectbox(
            "Select Film:",
            options=all_titles,
            index=current_idx,
            label_visibility="collapsed",
            key="cinematic_movie_select"
        )
        if chosen_title != st.session_state.selected_movie:
            st.session_state.selected_movie = chosen_title
            st.rerun()

    with s_col2:
        if st.button("🔍 Explore Selection", key="explore_curr_btn", use_container_width=True):
            st.rerun()

    with s_col3:
        if st.button("🎲 Surprise Me", key="surprise_curr_btn", use_container_width=True):
            picks = ["Avatar", "Inception", "Interstellar", "Pulp Fiction", "Gladiator", "The Matrix", "Fight Club", "The Godfather", "The Dark Knight", "Whiplash", "The Prestige"]
            st.session_state.selected_movie = random.choice([p for p in picks if p != st.session_state.selected_movie])
            st.rerun()

    # Active movie details and assets
    movie = get_movie_details(st.session_state.selected_movie)
    if movie:
        assets = get_movie_assets(movie.get("movie_id"))

        # 1. Hero Billboard
        st.markdown(render_cinematic_hero_billboard(movie, assets), unsafe_allow_html=True)

        # 2. Hero Action Buttons Row
        btn_col1, btn_col2, btn_col3, btn_col_space = st.columns([1.5, 1.5, 1.5, 3.5])
        
        with btn_col1:
            if st.button("▶ Play Trailer", key="hero_play_trailer_btn", use_container_width=True):
                open_trailer_modal(movie, assets.get("trailer"))

        with btn_col2:
            is_saved = movie["title"] in st.session_state.watchlist
            wl_label = "✓ In Watchlist" if is_saved else "+ Add to Watchlist"
            if st.button(wl_label, key="hero_watchlist_btn", use_container_width=True):
                if is_saved:
                    st.session_state.watchlist.remove(movie["title"])
                else:
                    st.session_state.watchlist.append(movie["title"])
                st.rerun()

        with btn_col3:
            if st.button("⚡ Recommend Similar", key="hero_rec_btn", use_container_width=True):
                st.session_state.active_nav_tab = "Featured"
                st.rerun()

        st.write("")

        # 3. Movie Information Strip (Director, Ratings & Reviews, Top Cast Profiles)
        st.markdown(render_movie_info_strip(movie, assets), unsafe_allow_html=True)

        # 4. "You Might Also Like" Section (4 Cards per row!)
        st.markdown('''
        <div class="section-headline-group">
            <div>
                <h2 class="section-main-title">You Might Also Like</h2>
                <div class="section-main-sub">Thematic nearest neighbors generated by 5,000-D Cosine Similarity.</div>
            </div>
        </div>
        ''', unsafe_allow_html=True)

        # Retrieve top 4 recommendations with authentic scores
        movie_title = st.session_state.selected_movie
        if movie_title in new_df["title"].values:
            m_idx = new_df[new_df["title"] == movie_title].index[0]
            distance = similarity[m_idx]
            top_matches = sorted(list(enumerate(distance)), reverse=True, key=lambda x: x[1])[1:5]
            
            rec_cols = st.columns(4)
            for idx, (rec_idx, sim_score) in enumerate(top_matches):
                rec_title = new_df.iloc[rec_idx].title
                rec_details = get_movie_details(rec_title)
                if not rec_details:
                    rec_details = {"title": rec_title, "release_year": "N/A", "genres": [], "vote_average": 0.0}
                
                with rec_cols[idx]:
                    st.markdown(render_movie_card_4col(rec_details, similarity_score=sim_score), unsafe_allow_html=True)
                    
                    sub_c1, sub_c2 = st.columns([1, 1])
                    with sub_c1:
                        if st.button("Select", key=f"sel_rec_{idx}", use_container_width=True):
                            select_film(rec_title)
                    with sub_c2:
                        rec_assets = get_movie_assets(rec_details.get("movie_id"))
                        if st.button("Trailer", key=f"trl_rec_{idx}", use_container_width=True):
                            open_trailer_modal(rec_details, rec_assets.get("trailer"))


# =========================================================
# TAB 2: DISCOVER MOVIES
# =========================================================
elif st.session_state.active_nav_tab == "Discover Movies":
    st.markdown('''
    <div class="section-headline-group">
        <div>
            <h1 class="section-main-title">Discover Movies</h1>
            <div class="section-main-sub">Browse top-rated and trending cinema from the TMDB catalog.</div>
        </div>
    </div>
    ''', unsafe_allow_html=True)

    popular_list = get_popular_movies(limit=8)
    
    st.markdown("<h3 style='color:#ffffff; font-size:18px; margin:20px 0 12px 0;'>🔥 Trending Catalog Hits</h3>", unsafe_allow_html=True)
    row1 = st.columns(4)
    for i in range(4):
        p_movie = popular_list[i]
        with row1[i]:
            st.markdown(render_movie_card_4col(p_movie), unsafe_allow_html=True)
            if st.button("View Movie", key=f"pop_view_{i}", use_container_width=True):
                select_film(p_movie["title"])

    st.write("")
    row2 = st.columns(4)
    for i in range(4, 8):
        p_movie = popular_list[i]
        with row2[i - 4]:
            st.markdown(render_movie_card_4col(p_movie), unsafe_allow_html=True)
            if st.button("View Movie", key=f"pop_view_{i}", use_container_width=True):
                select_film(p_movie["title"])


# =========================================================
# TAB 3: GENRES
# =========================================================
elif st.session_state.active_nav_tab == "Genres":
    st.markdown('''
    <div class="section-headline-group">
        <div>
            <h1 class="section-main-title">Genre Taxonomy</h1>
            <div class="section-main-sub">Filter films across 20 distinct cinematic categories.</div>
        </div>
    </div>
    ''', unsafe_allow_html=True)

    genres_list = get_genres_list()
    g_col1, g_col2 = st.columns([2, 5])
    with g_col1:
        sel_g = st.selectbox(
            "Select Genre:",
            options=genres_list,
            index=genres_list.index(st.session_state.selected_genre) if st.session_state.selected_genre in genres_list else 0,
            key="genre_tab_select"
        )
        st.session_state.selected_genre = sel_g

    genre_movies = get_movies_by_genre(sel_g, limit=8)
    
    if genre_movies:
        st.markdown(f"<h3 style='color:#ffffff; font-size:18px; margin:20px 0 12px 0;'>Top {sel_g} Titles</h3>", unsafe_allow_html=True)
        g_row1 = st.columns(4)
        for i in range(min(4, len(genre_movies))):
            gm = genre_movies[i]
            with g_row1[i]:
                st.markdown(render_movie_card_4col(gm), unsafe_allow_html=True)
                if st.button("View Movie", key=f"gm_view_{i}", use_container_width=True):
                    select_film(gm["title"])

        if len(genre_movies) > 4:
            st.write("")
            g_row2 = st.columns(4)
            for i in range(4, len(genre_movies)):
                gm = genre_movies[i]
                with g_row2[i - 4]:
                    st.markdown(render_movie_card_4col(gm), unsafe_allow_html=True)
                    if st.button("View Movie", key=f"gm_view_{i}", use_container_width=True):
                        select_film(gm["title"])


# =========================================================
# TAB 4: MY WATCHLIST
# =========================================================
elif st.session_state.active_nav_tab == "My Watchlist":
    st.markdown('''
    <div class="section-headline-group">
        <div>
            <h1 class="section-main-title">My Watchlist</h1>
            <div class="section-main-sub">Films bookmarked for future viewing.</div>
        </div>
    </div>
    ''', unsafe_allow_html=True)

    wl = st.session_state.watchlist
    if not wl:
        st.info("Your watchlist is currently empty. Click '+ Add to Watchlist' on any title to save it.")
    else:
        st.markdown(f"<span style='color:#A8ADB8; font-size:13px;'>Saved Films: <strong style='color:#ffffff;'>{len(wl)}</strong></span>", unsafe_allow_html=True)
        st.write("")
        
        # Display watchlist movies in rows of 4
        chunks = [wl[i:i + 4] for i in range(0, len(wl), 4)]
        for chunk_idx, chunk in enumerate(chunks):
            cols = st.columns(4)
            for idx, w_title in enumerate(chunk):
                w_movie = get_movie_details(w_title)
                if not w_movie:
                    w_movie = {"title": w_title, "release_year": "N/A", "genres": [], "vote_average": 0.0}
                with cols[idx]:
                    st.markdown(render_movie_card_4col(w_movie), unsafe_allow_html=True)
                    c_act1, c_act2 = st.columns([1, 1])
                    with c_act1:
                        if st.button("View", key=f"wl_view_{chunk_idx}_{idx}", use_container_width=True):
                            select_film(w_title)
                    with c_act2:
                        if st.button("Remove", key=f"wl_rem_{chunk_idx}_{idx}", use_container_width=True):
                            st.session_state.watchlist.remove(w_title)
                            st.rerun()
            st.write("")


# ---------------------------------------------------------
# Footer
# ---------------------------------------------------------
st.write("")
st.markdown("""
<div style="text-align: center; padding: 32px 10px; border-top: 1px solid rgba(255, 255, 255, 0.08); margin-top: 48px;">
    <div style="font-family: 'Outfit', sans-serif; font-size: 16px; font-weight: 800; color: #ffffff; letter-spacing: 0.5px; margin-bottom: 6px;">
        CINEMATCH <span style="color: #F5B82E; font-size: 13px; font-weight: 600;">AI</span>
    </div>
    <div style="color: #6B7280; font-size: 12px;">
        High-Performance Cinematic Discovery Platform &bull; TMDB 5000 Movies & Credits &bull; Cosine Similarity
    </div>
</div>
""", unsafe_allow_html=True)
