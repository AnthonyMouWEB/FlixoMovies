import { useEffect, useLayoutEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext.jsx";
import Home from "./pages/Home.jsx";
import Movies from "./pages/Movies.jsx";
import TVShows from "./pages/TVShows.jsx";
import Movie from "./pages/Movie.jsx";
import TV from "./pages/TV.jsx";
import Character from "./pages/Character.jsx";
import Wishlist from "./pages/Wishlist.jsx";

// Each page is reachable by its clean URL and by its old .html name
const routes = [
  { paths: ["/", "/index.html"], element: <Home /> },
  { paths: ["/movies", "/movies.html"], element: <Movies /> },
  { paths: ["/tvshows", "/tvshows.html"], element: <TVShows /> },
  { paths: ["/movie", "/movie.html"], element: <Movie /> },
  { paths: ["/tv", "/tv.html"], element: <TV /> },
  { paths: ["/character", "/character.html"], element: <Character /> },
  { paths: ["/wishlist", "/wishlist.html"], element: <Wishlist /> },
];

// Does what a full page load used to do: reset menus/search and scroll
function RouteEffects() {
  const { pathname, search, hash } = useLocation();
  const { closeMenu, closeMobileSearch, setSearchValue, setMobileQuery } = useApp();

  useLayoutEffect(() => {
    closeMenu();
    closeMobileSearch();

    const isListPage = /^\/(movies|tvshows)(\.html)?$/.test(pathname);
    const searchParam = new URLSearchParams(search).get("search");
    const value = isListPage && searchParam ? searchParam : "";
    setSearchValue(value);
    setMobileQuery(value);

    if (!hash) window.scrollTo(0, 0);
  }, [pathname, search]); // eslint-disable-line react-hooks/exhaustive-deps

  // "#footer" links
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) el.scrollIntoView();
    }
  }, [pathname, search, hash]);

  return null;
}

export default function App() {
  const location = useLocation();

  return (
    <AppProvider>
      <RouteEffects />
      {/* key = path + query, so a new URL re-mounts the page just like a page reload did */}
      <Routes location={location} key={location.pathname + location.search}>
        {routes.flatMap(({ paths, element }) =>
          paths.map((path) => <Route key={path} path={path} element={element} />),
        )}
        <Route path="*" element={<Home />} />
      </Routes>
    </AppProvider>
  );
}
