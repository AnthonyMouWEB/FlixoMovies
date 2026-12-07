import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import HamburgerMenu from "../components/HamburgerMenu.jsx";
import MobileSearch from "../components/MobileSearch.jsx";
import Footer from "../components/Footer.jsx";
import { getCharacter } from "../api/tmdb.js";
import { IMG_URL } from "../api/config.js";

export default function Character() {
  const [searchParams] = useSearchParams();
  const characterID = searchParams.get("id");
  const [character, setCharacter] = useState(null);

  useEffect(() => {
    document.title = "Flixo";
    if (characterID !== null) {
      getCharacter(characterID)
        .then(setCharacter)
        .catch((err) => console.error(err));
    }
  }, [characterID]);

  return (
    <>
      <Navbar />
      <HamburgerMenu />
      <MobileSearch />

      <div className="container">
        <div className="character-view">
          <div className="character-left">
            <img
              className="character-poster"
              src={character ? `${IMG_URL}${character.profile_path}` : ""}
              alt="film"
            />
          </div>
          <div className="character-right">
            <h1 className="character-name">{character && character.name}</h1>
            <p className="character-birthday">{character ? `Birth date - ${character.birthday}` : ""}</p>
            <p className="character-deathday">
              {character && character.deathday != null ? `Death Date - ${character.deathday}` : ""}
            </p>
            <p className="character-biography">{character && character.biography}</p>
          </div>
        </div>
      </div>

      <Footer text="Flixo -All Rights Reserved." />
    </>
  );
}
