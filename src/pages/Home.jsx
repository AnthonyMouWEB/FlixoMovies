import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import HamburgerMenu from "../components/HamburgerMenu.jsx";
import MobileSearch from "../components/MobileSearch.jsx";
import VideoPopup from "../components/VideoPopup.jsx";
import Footer from "../components/Footer.jsx";
import AutoSlider from "../components/AutoSlider.jsx";
import { getSlideMovies, getPopularCharacters } from "../api/tmdb.js";
import { IMG_URL } from "../api/config.js";

export default function Home() {
  const [searchParams] = useSearchParams();
  const searchID = searchParams.get("search");
  const [movies, setMovies] = useState([]);
  const [characters, setCharacters] = useState([]);

  useEffect(() => {
    document.title = "Flixo";

    getSlideMovies()
      .then((results) => {
        let filtered = results;
        if (searchID) {
          filtered = results.filter(
            (movie) => movie.title && movie.title.toLowerCase().includes(searchID.toLowerCase()),
          );
        }
        setMovies(filtered.filter((movie) => movie.poster_path !== null));
      })
      .catch((err) => console.error(err));

    getPopularCharacters()
      .then((results) => setCharacters(results.filter((c) => c.profile_path !== null)))
      .catch((err) => console.error(err));
  }, [searchID]);

  return (
    <>
      <Navbar isHome placeholder="Search movies & TV shows..." />
      <header className="header">
        <div className="container">
          <div className="header-container">
            <div className="header-left">
              <h2>Watch Movies</h2>
              <p>Watch Your Favorite Movie From Flixo</p>
              <img src="/Images/Group30.png" alt="Reviews" />{" "}
              <Link className="watchMovie" to="/movies">
                <i className="bi bi-play-fill"></i>Watch Movies
              </Link>{" "}
              <Link className="moreInfo" to="/movies">
                More Info <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
            <div className="header-right">
              <img src="/Images/FilmsPoster.png" alt="Films" />
            </div>
          </div>
        </div>
      </header>

      <HamburgerMenu />
      <MobileSearch />
      <VideoPopup open={false} src="" onClose={() => {}} />

      <div className="container">
        <div className="trendsCategory">
          <h2 className="category">Trends</h2>{" "}
          <Link className="seeMore" to="/movies">
            See More -&gt;
          </Link>
        </div>
        <div className="trending-slider">
          <AutoSlider className="films" count={movies.length}>
            {movies.map((movie) => (
              <Link key={movie.id} to={`/movie?id=${movie.id}`}>
                <img src={`${IMG_URL}${movie.poster_path}`} alt={movie.title} />
              </Link>
            ))}
          </AutoSlider>
        </div>
      </div>

      <div className="goldenGlobe"></div>

      <div className="container">
        <div className="trendsCategory">
          <h2 className="category">Actors</h2>
          <div className="trending-slider">
            <AutoSlider className="characters" count={characters.length}>
              {characters.map((character) => (
                <Link key={character.id} to={`/character?id=${character.id}`}>
                  <img src={`${IMG_URL}${character.profile_path}`} alt={character.name} />
                </Link>
              ))}
            </AutoSlider>
          </div>
        </div>
      </div>

      <div className="childPart">
        <h2>BEST PLATFORM</h2> <img src="/Images/animation.png" alt="animation" />{" "}
        <Link to="/movies">Watch Your Favorite Film</Link>
      </div>

      <Footer text="Flixo - All Rights Reserved." />
    </>
  );
}
