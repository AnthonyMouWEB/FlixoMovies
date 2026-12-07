import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import HamburgerMenu from "../components/HamburgerMenu.jsx";
import MobileSearch from "../components/MobileSearch.jsx";
import Footer from "../components/Footer.jsx";
import { getWishlist, saveWishlist } from "../utils/wishlist.js";
import { IMG_URL } from "../api/config.js";

export default function Wishlist() {
  const [wishlist, setWishlist] = useState(() => getWishlist());

  useEffect(() => {
    document.title = "Flixo";
  }, []);

  function removeItem(id) {
    const updated = wishlist.filter((w) => w.id !== id);
    saveWishlist(updated);
    setWishlist(updated);
  }

  return (
    <>
      <Navbar />
      <HamburgerMenu />
      <MobileSearch />

      <div className="container">
        <div className="wishlist-container">
          <h2 className="category">Wishlist</h2>
          <div className="wishedFilms-container">
            {wishlist.length === 0 ? (
              <div className="empty-wishlist" style={{ color: "red" }}>
                There are no wishlisted items
              </div>
            ) : (
              wishlist.map((item) => (
                <div key={`${item.media_type}-${item.id}`}>
                  <Link to={item.media_type === "tv" ? `/tv?id=${item.id}` : `/movie?id=${item.id}`}>
                    <img src={`${IMG_URL}${item.poster}`} alt={item.title} />
                  </Link>
                  <button onClick={() => removeItem(item.id)}>Remove From Wishlist</button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Footer text="Flixo -All Rights Reserved." />
    </>
  );
}
