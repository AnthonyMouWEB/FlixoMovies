import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { getAllMediaBySearch } from "../api/tmdb.js";
import { IMG_URL } from "../api/config.js";

/**
 * Top navigation bar.
 * - isHome: the home page links "Studios" to /#footer and the logo to "#"
 * - placeholder: some pages had a placeholder on the search input, some didn't
 */
export default function Navbar({ isHome = false, placeholder }) {
  const {
    theme,
    toggleTheme,
    openMenu,
    closeMenu,
    openMobileSearch,
    searchValue,
    setSearchValue,
    searchHandlerRef,
  } = useApp();
  const navigate = useNavigate();

  const [popupItems, setPopupItems] = useState([]);
  const [popupVisible, setPopupVisible] = useState(false);
  const inputRef = useRef(null);
  const popupRef = useRef(null);
  const popupRequest = useRef(0);

  // Hide the search popup when clicking anywhere else
  useEffect(() => {
    function onDocClick(e) {
      if (window.innerWidth <= 1092 || !popupRef.current || !inputRef.current) return;
      if (!popupRef.current.contains(e.target) && !inputRef.current.contains(e.target)) {
        setPopupVisible(false);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  function updateSearchPopup(value = "") {
    if (window.innerWidth <= 1092) return;

    setPopupItems([]);
    const requestId = ++popupRequest.current;

    if (!value.trim()) {
      setPopupVisible(false);
      return;
    }

    setPopupVisible(true);

    getAllMediaBySearch(value)
      .then((items) => {
        if (requestId !== popupRequest.current) return;
        const lower = value.toLowerCase();
        const filtered = items.filter(
          (item) =>
            ((item.title && item.title.toLowerCase().includes(lower)) ||
              (item.name && item.name.toLowerCase().includes(lower))) &&
            item.poster_path,
        );
        setPopupItems(filtered);
      })
      .catch((err) => console.error(err));
  }

  function handleInput(e) {
    const value = e.target.value;
    setSearchValue(value);
    if (searchHandlerRef.current) searchHandlerRef.current(value);
    updateSearchPopup(value);
  }

  function handleFocus() {
    if (window.innerWidth <= 1092) return;
    if (searchValue.trim() !== "") setPopupVisible(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const search = searchValue.trim();
    if (!search) return;
    navigate(`/movies?search=${encodeURIComponent(search)}`);
  }

  // Close the hamburger when a link in a nav-list is clicked
  function handleNavListClick(e) {
    if (e.target.closest("a")) closeMenu();
  }

  return (
    <nav className="navigator">
      <div className="container">
        <div className="nav-container">
          <div className="nav-left">
            {isHome ? <a href="#">Flixo</a> : <Link to="/">Flixo</Link>}
          </div>
          <div className="nav-center">
            <ul className="nav-list" onClick={handleNavListClick}>
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/movies">Movies</Link>
              </li>
              <li>
                <Link to="/tvshows">TV Shows</Link>
              </li>
              <li>{isHome ? <Link to="/#footer">Studios</Link> : <a href="#footer">Studios</a>}</li>
            </ul>
          </div>
          <div className="nav-right">
            <form className="searchForm" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="text"
                className="searchInput"
                placeholder={placeholder}
                value={searchValue}
                onChange={handleInput}
                onFocus={handleFocus}
              />{" "}
              <button type="submit" className="bi bi-search searchBtn"></button>{" "}
              <div
                ref={popupRef}
                className="search-popup"
                style={{ display: popupVisible ? "block" : "none" }}
              >
                {popupItems.map((item, index) => {
                  const isTV = item.media_type === "tv" || (item.name && !item.title);
                  const titleText = item.title || item.name;
                  return (
                    <Link key={`${item.media_type}-${item.id}-${index}`} to={isTV ? `/tv?id=${item.id}` : `/movie?id=${item.id}`}>
                      <img src={`${IMG_URL}${item.poster_path}`} alt={titleText} />
                      <span>{`${titleText} ${isTV ? "(TV Show)" : "(Movie)"}`}</span>
                    </Link>
                  );
                })}
              </div>
            </form>{" "}
            <Link to="/wishlist" className="bi bi-star-fill wishlistBtn"></Link>{" "}
            <i
              className={`bi ${theme === "dark" ? "bi-brightness-high-fill" : "bi-moon-fill"} themeBtn`}
              onClick={toggleTheme}
            ></i>
          </div>
          <div className="nav-mobile-group">
            <button
              type="button"
              className="nav-search-bar-btn"
              id="navMobileSearchBtn"
              aria-label="Open search"
              onClick={(e) => {
                e.preventDefault();
                openMobileSearch();
              }}
            >
              <i className="bi bi-search"></i>
              <span className="nav-search-bar-text">Search...</span>
            </button>
            <div className="hamburger">
              <i
                className="bi bi-list hamburgerBtn"
                onClick={(e) => {
                  e.preventDefault();
                  openMenu();
                }}
              ></i>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
