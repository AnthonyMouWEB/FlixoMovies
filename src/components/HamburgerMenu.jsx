import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";

const navItems = [
  { to: "/", icon: "bi-house-door-fill", name: "Home" },
  { to: "/movies", icon: "bi-film", name: "Movies", badge: { text: "HOT", className: "nav-link-badge" } },
  {
    to: "/tvshows",
    icon: "bi-tv-fill",
    name: "TV Shows",
    badge: { text: "SERIES", className: "nav-link-badge series" },
  },
  { to: "/#footer", icon: "bi-camera-reels-fill", name: "Studios" },
];

export default function HamburgerMenu() {
  const { menuOpen, closeMenu, openMobileSearch, toggleTheme } = useApp();

  function handleNavListClick(e) {
    if (e.target.closest("a")) closeMenu();
  }

  return (
    <>
      {/* Backdrop for hamburger drawer */}
      <div
        className={`hamburger-backdrop${menuOpen ? " active" : ""}`}
        id="hamburgerBackdrop"
        onClick={closeMenu}
      ></div>

      <div className={`hamburger-menu${menuOpen ? " active" : ""}`}>
        <div className="hamburger-header">
          <Link to="/" className="hamburger-brand">
            <img src="/Images/logo.png" alt="Flixo" className="hamburger-brand-logo" />
            <span className="hamburger-brand-title">Flixo</span>
          </Link>
          <button
            type="button"
            className="exitBtn"
            aria-label="Close menu"
            onClick={(e) => {
              e.preventDefault();
              closeMenu();
            }}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="hamburger-body">
          <div className="hamburger-section-head">
            <span>MENU</span>
          </div>

          <ul className="nav-list hamburger-nav-list" onClick={handleNavListClick}>
            {navItems.map((item) => (
              <li className="hamburger-nav-item" key={item.name}>
                <Link to={item.to} className="hamburger-nav-link">
                  <div className="nav-link-content">
                    <div className="nav-icon-box">
                      <i className={`bi ${item.icon}`}></i>
                    </div>
                    <span className="nav-link-name">{item.name}</span>
                  </div>
                  {item.badge && <span className={item.badge.className}>{item.badge.text}</span>}
                  <i className="bi bi-chevron-right nav-link-arrow"></i>
                </Link>
              </li>
            ))}
          </ul>

          <div className="hamburger-divider"></div>

          <div className="hamburger-section-head">
            <span>QUICK ACTIONS</span>
          </div>

          <div className="hamburger-actions-grid">
            <button
              type="button"
              className="hamburger-action-card hamburgerSearchBtn"
              aria-label="Search"
              onClick={(e) => {
                e.preventDefault();
                openMobileSearch();
              }}
            >
              <div className="action-card-icon search-glow">
                <i className="bi bi-search"></i>
              </div>
              <span className="action-card-title">Search</span>
              <span className="action-card-subtitle">Find films</span>
            </button>
            <Link to="/wishlist" className="hamburger-action-card wishlistBtn" aria-label="Wishlist">
              <div className="action-card-icon star-glow">
                <i className="bi bi-star-fill"></i>
              </div>
              <span className="action-card-title">Wishlist</span>
              <span className="action-card-subtitle">Saved titles</span>
            </Link>
            <button
              type="button"
              className="hamburger-action-card themeBtn"
              aria-label="Toggle theme"
              onClick={toggleTheme}
            >
              <div className="action-card-icon theme-glow">
                <i className="bi bi-brightness-high-fill"></i>
              </div>
              <span className="action-card-title">Theme</span>
              <span className="action-card-subtitle">Dark / Light</span>
            </button>
          </div>

          <div className="hamburger-footer">
            <div className="hamburger-footer-pill">
              <i className="bi bi-shield-check"></i>
              <span>Flixo Streaming &bull; Premium HD</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
