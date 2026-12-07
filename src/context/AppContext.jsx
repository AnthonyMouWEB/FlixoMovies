import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const AppContext = createContext(null);

export function useApp() {
  return useContext(AppContext);
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState(""); // desktop navbar search input
  const [mobileQuery, setMobileQuery] = useState(""); // mobile search modal input

  // A page (Movies / TV Shows) can register a function that runs while the user types in the navbar search
  const searchHandlerRef = useRef(null);

  // ---- theme ----
  useEffect(() => {
    const themeLink = document.getElementById("theme-style");
    if (themeLink) {
      themeLink.href = theme === "dark" ? "/css/styleDark.css" : "/css/styleLight.css";
    }
  }, [theme]);

  // ---- hamburger menu ----
  const openMenu = useCallback(() => {
    setMenuOpen(true);
    document.body.style.overflow = "hidden";
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    document.body.style.overflow = "";
  }, []);

  const toggleTheme = useCallback(() => {
    document.body.classList.add("fade");

    setTimeout(() => {
      const currentTheme = localStorage.getItem("theme") || "dark";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      localStorage.setItem("theme", nextTheme);
      setTheme(nextTheme);
      closeMenu();
      document.body.classList.remove("fade");
    }, 300);
  }, [closeMenu]);

  // ---- mobile search modal ----
  const openMobileSearch = useCallback(() => {
    closeMenu();
    setMobileSearchOpen(true);
    document.body.style.overflow = "hidden";
  }, [closeMenu]);

  const closeMobileSearch = useCallback(() => {
    setMobileSearchOpen(false);
    document.body.style.overflow = "";
  }, []);

  // Escape closes the mobile search and the hamburger menu
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") {
        if (mobileSearchOpen) closeMobileSearch();
        if (menuOpen) closeMenu();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileSearchOpen, menuOpen, closeMobileSearch, closeMenu]);

  const value = {
    theme,
    toggleTheme,
    menuOpen,
    openMenu,
    closeMenu,
    mobileSearchOpen,
    openMobileSearch,
    closeMobileSearch,
    searchValue,
    setSearchValue,
    mobileQuery,
    setMobileQuery,
    searchHandlerRef,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
