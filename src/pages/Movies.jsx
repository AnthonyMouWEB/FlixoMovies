import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import HamburgerMenu from "../components/HamburgerMenu.jsx";
import MobileSearch from "../components/MobileSearch.jsx";
import VideoPopup from "../components/VideoPopup.jsx";
import Footer from "../components/Footer.jsx";
import MediaCard from "../components/MediaCard.jsx";
import { useApp } from "../context/AppContext.jsx";
import { getAllMovies, getAllMediaBySearch, getGenres, fetchMoviesByGenre } from "../api/tmdb.js";
import { IMG_URL, genresURL } from "../api/config.js";
import { noResultsStyle } from "../utils/styles.js";

export default function Movies() {
  const [searchParams] = useSearchParams();
  const searchID = searchParams.get("search");
  const { searchHandlerRef } = useApp();

  // view.mode: "cards" (poster + badge) | "plain" (genre filter results) | "empty"
  const [view, setView] = useState({ mode: "cards", items: [] });
  const [genres, setGenres] = useState([]);
  const [activeGenre, setActiveGenre] = useState("all");
  const requestRef = useRef(0);
  const debounceRef = useRef(null);

  function loadDefaultMovies() {
    const id = ++requestRef.current;
    setView({ mode: "cards", items: [] });
    getAllMovies()
      .then((movies) => {
        if (id === requestRef.current) setView({ mode: "cards", items: movies });
      })
      .catch((err) => console.error(err));
  }

  function loadSearchMovies(query) {
    const id = ++requestRef.current;
    setView({ mode: "cards", items: [] });
    getAllMediaBySearch(query)
      .then((items) => {
        if (id !== requestRef.current) return;
        setView(items.length === 0 ? { mode: "empty", items: [] } : { mode: "cards", items });
      })
      .catch((err) => console.error(err));
  }

  function handleGenreSelection(genreId) {
    const id = ++requestRef.current;
    fetchMoviesByGenre(genreId).then((movies) => {
      if (id === requestRef.current) setView({ mode: "plain", items: movies });
    });
  }

  // First load (or ?search=...)
  useEffect(() => {
    document.title = "Flixo";
    if (searchID) {
      loadSearchMovies(searchID);
    } else {
      loadDefaultMovies();
    }

    getGenres(genresURL)
      .then(setGenres)
      .catch((err) => console.error("Error fetching genres:", err));

    return () => clearTimeout(debounceRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Live results while typing in the navbar search
  useEffect(() => {
    searchHandlerRef.current = (value) => {
      setActiveGenre("all");
      clearTimeout(debounceRef.current);
      if (value && value.trim() !== "") {
        debounceRef.current = setTimeout(() => loadSearchMovies(value), 300);
      } else {
        loadDefaultMovies();
      }
    };
    return () => {
      searchHandlerRef.current = null;
    };
  });

  return (
    <>
      <Navbar placeholder="Search movies & TV shows..." />
      <VideoPopup open={false} src="" onClose={() => {}} />
      <HamburgerMenu />
      <MobileSearch />

      <div className="container moviesContainer">
        <label>Filter Genres:</label>

        <div id="genre-select" className="genre-chips">
          {genres.length > 0 &&
            [{ id: "all", name: "All Genres" }, ...genres].map((genre) => (
              <button
                key={genre.id}
                className={`genre-pill${String(activeGenre) === String(genre.id) ? " active" : ""}`}
                data-value={genre.id}
                onClick={() => {
                  setActiveGenre(genre.id);
                  handleGenreSelection(String(genre.id));
                }}
              >
                {genre.name}
              </button>
            ))}
        </div>

        <div className="movie-detail">
          {view.mode === "empty" && <div style={noResultsStyle}>No movies or TV shows found matching your search.</div>}
          {view.mode === "cards" && view.items.map((item, i) => <MediaCard key={i} item={item} />)}
          {view.mode === "plain" &&
            view.items.map((movie, i) => (
              <Link key={i} to={`/movie?id=${movie.id}`}>
                <img src={`${IMG_URL}${movie.poster_path}`} alt={movie.title} />
              </Link>
            ))}
        </div>
      </div>

      <Footer text="Flixo -All Rights Reserved." />
    </>
  );
}
