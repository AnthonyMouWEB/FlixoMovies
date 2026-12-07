import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { getAllMediaBySearch } from "../api/tmdb.js";
import { IMG_URL_SMALL } from "../api/config.js";

// Top search popup for mobile / smaller devices
export default function MobileSearch() {
  const { mobileSearchOpen, closeMobileSearch, mobileQuery, setMobileQuery } = useApp();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const debounceRef = useRef(null);
  const requestRef = useRef(0);

  // status: idle | loading | empty | error | done
  const [result, setResult] = useState({ status: "idle", query: "", items: [] });
  const [clearVisible, setClearVisible] = useState(false);

  function updateMobileSearchResults(query) {
    clearTimeout(debounceRef.current);
    const requestId = ++requestRef.current;
    const trimmed = (query || "").trim();

    setClearVisible(Boolean(trimmed));

    if (!trimmed) {
      setResult({ status: "idle", query: "", items: [] });
      return;
    }

    setResult({ status: "loading", query: trimmed, items: [] });

    debounceRef.current = setTimeout(() => {
      getAllMediaBySearch(trimmed)
        .then((items) => {
          if (requestId !== requestRef.current) return;
          const queryLower = trimmed.toLowerCase();

          // Keep titles that contain the typed text
          const filtered = items.filter((item) => {
            const title = (item.title || item.name || "").toLowerCase();
            return title.includes(queryLower);
          });

          // Titles that start with the typed text come first
          filtered.sort((a, b) => {
            const aStarts = (a.title || a.name || "").toLowerCase().startsWith(queryLower);
            const bStarts = (b.title || b.name || "").toLowerCase().startsWith(queryLower);
            if (aStarts && !bStarts) return -1;
            if (!aStarts && bStarts) return 1;
            return 0;
          });

          setResult({ status: filtered.length ? "done" : "empty", query: trimmed, items: filtered });
        })
        .catch((err) => {
          if (requestId !== requestRef.current) return;
          console.error("Search fetch error:", err);
          setResult({ status: "error", query: trimmed, items: [] });
        });
    }, 200);
  }

  // When the modal opens: focus the input and refresh results
  useEffect(() => {
    if (!mobileSearchOpen) return;
    const t = setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        const val = inputRef.current.value.trim();
        if (val) updateMobileSearchResults(val);
      }
    }, 120);
    return () => clearTimeout(t);
  }, [mobileSearchOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  function handleSubmit(e) {
    e.preventDefault();
    const q = mobileQuery.trim();
    if (q) {
      closeMobileSearch();
      navigate(`/movies?search=${encodeURIComponent(q)}`);
    }
  }

  function renderResults() {
    if (result.status === "loading") {
      return (
        <div className="mobile-search-message">
          <i className="bi bi-arrow-repeat spin"></i>
          <span>{`Searching for "${result.query}"...`}</span>
        </div>
      );
    }
    if (result.status === "empty") {
      return (
        <div className="mobile-search-message">
          <i className="bi bi-film"></i>
          <span>{`No movies or TV shows found matching "${result.query}"`}</span>
        </div>
      );
    }
    if (result.status === "error") {
      return (
        <div className="mobile-search-message" style={{ color: "#ff5252" }}>
          <i className="bi bi-exclamation-triangle"></i>
          <span>Unable to load search results. Please try again.</span>
        </div>
      );
    }
    if (result.status === "done") {
      return result.items.map((item, index) => {
        const isTV = item.media_type === "tv" || (item.name && !item.title);
        const title = item.title || item.name || "Untitled";
        const posterUrl = item.poster_path ? `${IMG_URL_SMALL}${item.poster_path}` : "/Images/logo.png";
        const releaseDate = item.release_date || item.first_air_date || "";
        const year = releaseDate ? releaseDate.split("-")[0] : "";
        const rating = item.vote_average ? item.vote_average.toFixed(1) : "";

        return (
          <Link
            key={`${item.media_type}-${item.id}-${index}`}
            to={isTV ? `/tv?id=${item.id}` : `/movie?id=${item.id}`}
            className="mobile-search-item"
            onClick={closeMobileSearch}
          >
            <img
              src={posterUrl}
              alt={title}
              className="mobile-search-item-poster"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/Images/logo.png";
              }}
            />
            <div className="mobile-search-item-info">
              <div className="mobile-search-item-title">{title}</div>
              <div className="mobile-search-item-meta">
                <span className={`mobile-search-badge ${isTV ? "tv" : "movie"}`}>{isTV ? "TV Show" : "Movie"}</span>
                {year && <span className="mobile-search-year">{year}</span>}
                {rating && (
                  <span className="mobile-search-rating">
                    <i className="bi bi-star-fill"></i>
                    {` ${rating}`}
                  </span>
                )}
              </div>
            </div>
            <i className="bi bi-chevron-right mobile-search-item-arrow"></i>
          </Link>
        );
      });
    }
    return null;
  }

  return (
    <div
      id="mobileSearchModal"
      className={`mobile-search-modal${mobileSearchOpen ? " active" : ""}`}
      aria-hidden={mobileSearchOpen ? "false" : "true"}
    >
      <div className="mobile-search-backdrop" onClick={closeMobileSearch}></div>
      <div className="mobile-search-dialog">
        <form className="mobile-search-bar" id="mobileSearchForm" onSubmit={handleSubmit}>
          <i className="bi bi-search mobile-search-icon"></i>
          <input
            ref={inputRef}
            type="text"
            id="mobileSearchInput"
            className="mobile-search-input"
            placeholder="Search movies & TV shows..."
            autoComplete="off"
            value={mobileQuery}
            onChange={(e) => {
              setMobileQuery(e.target.value);
              updateMobileSearchResults(e.target.value);
            }}
          />
          <button
            type="button"
            id="mobileSearchClear"
            className={`bi bi-x-circle-fill mobile-search-clear${clearVisible ? " visible" : ""}`}
            aria-label="Clear search"
            onClick={() => {
              setMobileQuery("");
              if (inputRef.current) inputRef.current.focus();
              updateMobileSearchResults("");
            }}
          ></button>
          <button
            type="button"
            id="mobileSearchClose"
            className="bi bi-x-lg mobile-search-close"
            aria-label="Close search"
            onClick={(e) => {
              e.preventDefault();
              closeMobileSearch();
            }}
          ></button>
        </form>
        <div id="mobileSearchResults" className={`mobile-search-results${result.status !== "idle" ? " has-content" : ""}`}>
          {renderResults()}
        </div>
      </div>
    </div>
  );
}
