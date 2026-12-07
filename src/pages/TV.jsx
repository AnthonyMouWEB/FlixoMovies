import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import HamburgerMenu from "../components/HamburgerMenu.jsx";
import MobileSearch from "../components/MobileSearch.jsx";
import VideoPopup from "../components/VideoPopup.jsx";
import Footer from "../components/Footer.jsx";
import RatingCircle from "../components/RatingCircle.jsx";
import useWishlistMessage from "../hooks/useWishlistMessage.js";
import { getTV, getTVSeason } from "../api/tmdb.js";
import { IMG_URL } from "../api/config.js";
import { addToWishlist } from "../utils/wishlist.js";

function EpisodeCard({ ep, active, showPoster, onClick }) {
  const stillSrc = ep.still_path
    ? `${IMG_URL}${ep.still_path}`
    : showPoster
      ? `${IMG_URL}${showPoster}`
      : "/Images/logo.png";

  return (
    <div className={`episode-card${active ? " active-episode" : ""}`} onClick={onClick}>
      <div className="episode-img-wrapper">
        <img src={stillSrc} alt={ep.name} /> <span className="episode-badge">{`E${ep.episode_number}`}</span>{" "}
        <div className="play-overlay">
          <i className="bi bi-play-circle-fill"></i>
        </div>
      </div>
      <div className="episode-info">
        <h4 className="episode-title">
          {`${ep.episode_number}. ${ep.name}`}
        </h4>
        <div className="episode-meta">
          <span>
            <i className="bi bi-calendar"></i>
            {` ${ep.air_date || "N/A"}`}
          </span>
          {ep.runtime ? (
            <>
              {" "}
              <span style={{ marginLeft: "10px" }}>
                <i className="bi bi-clock"></i>
                {` ${ep.runtime} min`}
              </span>
            </>
          ) : null}
        </div>
        <p className="episode-overview">{ep.overview || "No description available for this episode."}</p>
        <button className="episode-watch-btn">
          <i className="bi bi-play-fill"></i>
          {` Watch Episode ${ep.episode_number}`}
        </button>
      </div>
    </div>
  );
}

export default function TV() {
  const [searchParams] = useSearchParams();
  const tvID = searchParams.get("id");
  const [tv, setTv] = useState(null);
  const [activeSeason, setActiveSeason] = useState(1);
  const [episodesState, setEpisodesState] = useState({ status: "idle", episodes: [] });
  const [activeEpisodeCard, setActiveEpisodeCard] = useState(1);
  const [seasonTitle, setSeasonTitle] = useState("Episodes");
  const [indicator, setIndicator] = useState("Selected: Season 1, Episode 1");
  const [video, setVideo] = useState({ open: false, src: "" });
  const [message, showMessage] = useWishlistMessage();
  const seasonRequest = useRef(0);

  function playTvVideo(season, episode) {
    setVideo({ open: true, src: `https://cinesrc.st/embed/tv/${tvID}?s=${season}&e=${episode}` });
  }

  function loadSeasonEpisodes(seasonNumber) {
    const id = ++seasonRequest.current;
    setEpisodesState({ status: "loading", episodes: [] });
    setSeasonTitle(`Season ${seasonNumber} Episodes`);
    setActiveEpisodeCard(1);

    getTVSeason(tvID, seasonNumber)
      .then((seasonData) => {
        if (id !== seasonRequest.current) return;
        const episodes = seasonData.episodes || [];
        setEpisodesState({ status: episodes.length ? "done" : "empty", episodes });
      })
      .catch((err) => {
        if (id !== seasonRequest.current) return;
        console.error("Error loading season episodes:", err);
        setEpisodesState({ status: "error", episodes: [] });
      });
  }

  // Seasons to show: regular seasons (>= 1), or season 0 if that's all there is
  const seasonsToDisplay = (() => {
    if (!tv || !tv.seasons || tv.seasons.length === 0) return [];
    const valid = tv.seasons.filter((s) => s.season_number > 0);
    return valid.length > 0 ? valid : tv.seasons;
  })();

  useEffect(() => {
    document.title = "Flixo - TV Show";
    if (tvID === null) return;

    getTV(tvID)
      .then((data) => {
        if (!data || !data.name) return;
        setTv(data);

        if (data.seasons && data.seasons.length > 0) {
          const valid = data.seasons.filter((s) => s.season_number > 0);
          const seasons = valid.length > 0 ? valid : data.seasons;
          const first = seasons.length > 0 ? seasons[0].season_number : 1;
          setActiveSeason(first);
          loadSeasonEpisodes(first);
        }
      })
      .catch((err) => console.error(err));
  }, [tvID]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleWishlist() {
    if (!tv) return;
    const added = addToWishlist({
      id: tv.id,
      title: tv.name,
      poster: tv.poster_path,
      media_type: "tv",
    });
    if (added) showMessage("Added to wishlist", "green");
    else showMessage("TV Show is already in wishlist", "orange");
  }

  function renderEpisodes() {
    switch (episodesState.status) {
      case "loading":
        return <p style={{ color: "#228ee5", fontSize: "1.2rem" }}>Loading episodes...</p>;
      case "empty":
        return <p style={{ color: "orange" }}>No episodes found for this season.</p>;
      case "error":
        return <p style={{ color: "red" }}>Failed to load episodes.</p>;
      case "done":
        return episodesState.episodes.map((ep) => (
          <EpisodeCard
            key={ep.id || ep.episode_number}
            ep={ep}
            showPoster={tv && tv.poster_path}
            active={ep.episode_number === activeEpisodeCard}
            onClick={() => {
              setActiveEpisodeCard(ep.episode_number);
              setIndicator(`Selected: Season ${activeSeason}, Episode ${ep.episode_number}`);
              playTvVideo(activeSeason, ep.episode_number);
            }}
          />
        ));
      default:
        return null;
    }
  }

  return (
    <>
      <Navbar placeholder="Search movies & TV shows..." />
      <HamburgerMenu />
      <MobileSearch />

      <div className="container">
        <div className="film-view tv-view">
          <div className="film-left">
            <img className="movie-poster tv-poster" src={tv ? `${IMG_URL}${tv.poster_path}` : ""} alt="TV Show poster" />
          </div>
          <div className="film-right">
            <h1 className="movie-title tv-title">{tv && tv.name}</h1>
            <p className="movie-tagline tv-tagline" style={{ fontStyle: "italic", opacity: 0.8, marginBottom: "10px" }}>
              {tv && tv.tagline ? `"${tv.tagline}"` : ""}
            </p>
            <p className="movie-overview tv-overview">{tv && tv.overview}</p>
            <RatingCircle className="movie-rating tv-rating" loaded={Boolean(tv)} vote={tv && tv.vote_average} />
            <p className="movie-release tv-release">{tv ? `First Air Date: ${tv.first_air_date || "N/A"}` : ""}</p>
            <p className="tv-episodes-info" style={{ fontWeight: 600, margin: "10px 0", color: "#228ee5" }}>
              {tv ? `Total Seasons: ${tv.number_of_seasons || 0} | Total Episodes: ${tv.number_of_episodes || 0}` : ""}
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "15px", justifyContent: "center" }}>
              <button
                className="watchMovie watchTvShow"
                onClick={(e) => {
                  e.preventDefault();
                  if (tv) playTvVideo(activeSeason, 1);
                }}
              >
                <i className="bi bi-play-fill"></i> Watch Show
              </button>
              <button className="wishlistAddBtn tvWishlistBtn" onClick={handleWishlist}>
                <i className="bi bi-star"></i> Add To Wishlist
              </button>
            </div>
            <div className="wishlist-message" style={message.style}>
              {message.text}
            </div>
          </div>
        </div>
      </div>

      <div className="container seasons-episodes-section">
        <div className="seasons-header-bar">
          <h2 className="seasons-heading">
            <i className="bi bi-collection-play"></i> Seasons &amp; Episodes
          </h2>
          <div
            className="active-episode-indicator"
            id="activeEpisodeIndicator"
            style={{ fontWeight: 600, fontSize: "1.1rem", color: "#f29335" }}
          >
            {indicator}
          </div>
        </div>

        <div className="seasons-tabs-wrapper">
          <label className="seasons-label">Select Season:</label>
          <div className="seasons-tabs" id="seasonsTabs">
            {seasonsToDisplay.map((season) => (
              <button
                key={season.id || season.season_number}
                className={`season-btn${season.season_number === activeSeason ? " active" : ""}`}
                onClick={() => {
                  setActiveSeason(season.season_number);
                  loadSeasonEpisodes(season.season_number);
                }}
              >
                {season.name || `Season ${season.season_number}`}
              </button>
            ))}
          </div>
        </div>

        <div className="episodes-container">
          <h3 className="current-season-title" id="currentSeasonTitle">
            {seasonTitle}
          </h3>
          <div className="episodes-grid" id="episodesGrid">
            {renderEpisodes()}
          </div>
        </div>
      </div>

      <VideoPopup
        open={video.open}
        src={video.src}
        width="100%"
        height="100%"
        title="TV Show Player"
        onClose={() => setVideo({ open: false, src: "" })}
      />

      <Footer text="Flixo - All Rights Reserved." />
    </>
  );
}
