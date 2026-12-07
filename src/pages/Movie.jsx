import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import HamburgerMenu from "../components/HamburgerMenu.jsx";
import MobileSearch from "../components/MobileSearch.jsx";
import VideoPopup from "../components/VideoPopup.jsx";
import Footer from "../components/Footer.jsx";
import RatingCircle from "../components/RatingCircle.jsx";
import useWishlistMessage from "../hooks/useWishlistMessage.js";
import { getMovie } from "../api/tmdb.js";
import { IMG_URL } from "../api/config.js";
import { addToWishlist } from "../utils/wishlist.js";

const buttonsStyle = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginTop: "15px",
  justifyContent: "center",
  flexDirection: "column",
  textAlign: "center",
  alignItems: "center",
};

export default function Movie() {
  const [searchParams] = useSearchParams();
  const filmID = searchParams.get("id");
  const [movie, setMovie] = useState(null);
  const [video, setVideo] = useState({ open: false, src: "" });
  const [message, showMessage] = useWishlistMessage();

  useEffect(() => {
    document.title = "Flixo";
    if (filmID !== null) {
      getMovie(filmID)
        .then(setMovie)
        .catch((err) => console.error(err));
    }
  }, [filmID]);

  function handleWatch(e) {
    e.preventDefault();
    if (filmID === null) return;
    setVideo({ open: true, src: `https://cinesrc.st/embed/movie/${filmID}` });
  }

  function handleWishlist() {
    if (!movie) return;
    const added = addToWishlist({
      id: movie.id,
      title: movie.title,
      poster: movie.poster_path,
      media_type: "movie",
    });
    if (added) showMessage("Added to wishlist", "green");
    else showMessage("Movie is already in wishlist", "orange");
  }

  return (
    <>
      <Navbar />
      <HamburgerMenu />
      <MobileSearch />

      <div className="container">
        <div className="film-view">
          <div className="film-left">
            <img className="movie-poster" src={movie ? `${IMG_URL}${movie.poster_path}` : ""} alt="film" />
          </div>
          <div className="film-right">
            <h1 className="movie-title">{movie && movie.title}</h1>
            <p className="movie-overview">{movie && movie.overview}</p>
            <RatingCircle className="movie-rating" loaded={Boolean(movie)} vote={movie && movie.vote_average} />
            <p className="movie-release">{movie ? `Release: ${movie.release_date}` : ""}</p>
            <div style={buttonsStyle}>
              <button style={{ width: "300px" }} className="watchMovie trailer" onClick={handleWatch}>
                <i className="bi bi-play-fill"></i> Watch Movie
              </button>
              <button style={{ width: "300px" }} className="wishlistAddBtn" onClick={handleWishlist}>
                <i className="bi bi-star"></i> Add To Wishlist
              </button>
            </div>
            <div className="wishlist-message" style={message.style}>
              {message.text}
            </div>
          </div>
        </div>
      </div>

      <VideoPopup
        open={video.open}
        src={video.src}
        width="100%"
        height="100%"
        onClose={() => setVideo({ open: false, src: "" })}
      />

      <Footer text="Flixo -All Rights Reserved." />
    </>
  );
}
