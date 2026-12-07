import { Link } from "react-router-dom";
import { IMG_URL } from "../api/config.js";

// Poster card with a MOVIE / TV SHOW badge (used on the Movies and TV Shows pages)
export default function MediaCard({ item }) {
  if (!item.poster_path) return null;
  const isTV = item.media_type === "tv" || (item.name && !item.title);
  const title = item.title || item.name;

  return (
    <Link to={isTV ? `/tv?id=${item.id}` : `/movie?id=${item.id}`} style={{ position: "relative" }}>
      <img src={`${IMG_URL}${item.poster_path}`} alt={title} />
      <span className="card-media-type">{isTV ? "TV SHOW" : "MOVIE"}</span>
    </Link>
  );
}
