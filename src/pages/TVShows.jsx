import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import HamburgerMenu from "../components/HamburgerMenu.jsx";
import MobileSearch from "../components/MobileSearch.jsx";
import VideoPopup from "../components/VideoPopup.jsx";
import Footer from "../components/Footer.jsx";
import MediaCard from "../components/MediaCard.jsx";
import { useApp } from "../context/AppContext.jsx";
import { noResultsStyle } from "../utils/styles.js";
import {
  getAllPopularTVShows,
  getAllMediaBySearch,
  searchTVShows,
  getGenres,
  fetchTVShowsByGenre,
} from "../api/tmdb.js";
import { tvGenresURL } from "../api/config.js";

const asTV = (shows) => shows.map((s) => ({ ...s, media_type: "tv" }));

export default function TVShows() {
  const [searchParams] = useSearchParams();
  const searchID = searchParams.get("search");
  const { searchHandlerRef } = useApp();

  // view.mode: "cards" | "empty"
  const [view, setView] = useState({ mode: "cards", items: [], message: "" });
  const [genres, setGenres] = useState([]);
  const [activeGenre, setActiveGenre] = useState("all");
  const requestRef = useRef(0);
  const debounceRef = useRef(null);

  function show(id, items, emptyMessage) {
    if (id !== requestRef.current) return;
    if (items.length === 0 && emptyMessage) {
      setView({ mode: "empty", items: [], message: emptyMessage });
    } else {
      setView({ mode: "cards", items, message: "" });
    }
  }

  function loadDefaultTVShows() {
    const id = ++requestRef.current;
    setView({ mode: "cards", items: [], message: "" });
    getAllPopularTVShows()
      .then((shows) => show(id, asTV(shows)))
      .catch((err) => console.error(err));
  }

  function loadSearchTVShows(query) {
    const id = ++requestRef.current;
    setView({ mode: "cards", items: [], message: "" });
    searchTVShows(query)
      .then((shows) => show(id, asTV(shows), "No TV shows found matching your search."))
      .catch((err) => console.error(err));
  }

  // Typing in the navbar search shows movies AND TV shows (same as before)
  function loadSearchAll(query) {
    const id = ++requestRef.current;
    setView({ mode: "cards", items: [], message: "" });
    getAllMediaBySearch(query)
      .then((items) => show(id, items, "No movies or TV shows found matching your search."))
      .catch((err) => console.error(err));
  }

  function handleTVGenreSelection(genreId) {
    const id = ++requestRef.current;
    fetchTVShowsByGenre(genreId).then((shows) => show(id, asTV(shows)));
  }

  useEffect(() => {
    document.title = "Flixo - TV Shows";
    if (searchID) {
      loadSearchTVShows(searchID);
    } else {
      loadDefaultTVShows();
    }

    getGenres(tvGenresURL)
      .then(setGenres)
      .catch((err) => console.error("Error fetching TV genres:", err));

    return () => clearTimeout(debounceRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    searchHandlerRef.current = (value) => {
      clearTimeout(debounceRef.current);
      if (value && value.trim() !== "") {
        debounceRef.current = setTimeout(() => loadSearchAll(value), 300);
      } else {
        loadDefaultTVShows();
      }
    };
    return () => {
      searchHandlerRef.current = null;
    };
  });

  return (
    <>
      <Navbar placeholder="Search movies & TV shows..." />
      <VideoPopup open={false} src="" onClose={() => {}} title="Video player" />
      <HamburgerMenu />
      <MobileSearch />

      <div className="container moviesContainer">
        <label>Filter TV Genres:</label>
        <div id="tv-genre-select" className="genre-chips">
          {genres.length > 0 &&
            [{ id: "all", name: "All Genres" }, ...genres].map((genre) => (
              <button
                key={genre.id}
                className={`genre-pill${String(activeGenre) === String(genre.id) ? " active" : ""}`}
                data-value={genre.id}
                onClick={() => {
                  setActiveGenre(genre.id);
                  handleTVGenreSelection(String(genre.id));
                }}
              >
                {genre.name}
              </button>
            ))}
        </div>
        <div className="movie-detail tv-shows-detail">
          {view.mode === "empty" && <div style={noResultsStyle}>{view.message}</div>}
          {view.mode === "cards" && view.items.map((item, i) => <MediaCard key={i} item={item} />)}
        </div>
      </div>

      <Footer text="Flixo - All Rights Reserved." />
    </>
  );
}
