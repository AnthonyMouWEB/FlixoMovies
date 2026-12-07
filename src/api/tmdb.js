import {
  options,
  moviesURL,
  searchMoviesURL,
  searchTvURL,
  charactersURL,
  popularTVURL,
} from "./config.js";

// ---- single requests (same as the old js/get*.js files) ----

export function getMovies(url, opts = options) {
  return fetch(url, opts).then((res) => {
    if (res.ok) {
      return res.json();
    } else {
      throw new Error("Error Getting Movies");
    }
  });
}

export function getCharacters(url, opts = options) {
  return fetch(url, opts).then((res) => {
    if (res.ok) {
      return res.json();
    } else {
      throw new Error("Error Getting Movies");
    }
  });
}

export function getTVs(url, opts = options) {
  return fetch(url, opts).then((res) => res.json());
}

export function getMovie(filmID) {
  return fetch(`https://api.themoviedb.org/3/movie/${filmID}`, options).then((res) => res.json());
}

export function getTrailer(filmID) {
  return fetch(`https://api.themoviedb.org/3/movie/${filmID}/videos`, options).then((res) => res.json());
}

export function getTV(tvID) {
  return fetch(`https://api.themoviedb.org/3/tv/${tvID}`, options).then((res) => res.json());
}

export function getTVSeason(tvID, seasonNumber) {
  return fetch(`https://api.themoviedb.org/3/tv/${tvID}/season/${seasonNumber}`, options).then((res) =>
    res.json(),
  );
}

export function getCharacter(characterId) {
  return fetch(`https://api.themoviedb.org/3/person/${characterId}`, options).then((res) => res.json());
}

export function getGenres(url) {
  return fetch(url, options)
    .then((res) => res.json())
    .then((data) => data.genres || []);
}

// ---- combined helpers (moved here from the old script.js) ----

export function getAllMediaBySearch(searchValue) {
  const encodedQuery = encodeURIComponent(searchValue);
  const moviePromise = getMovies(`${searchMoviesURL}${encodedQuery}`);
  const tvPromise = getTVs(`${searchTvURL}${encodedQuery}`);

  return Promise.all([moviePromise, tvPromise]).then(([movieRes, tvRes]) => {
    const movies = (movieRes.results || []).map((m) => ({ ...m, media_type: "movie" }));
    const tvs = (tvRes.results || []).map((t) => ({ ...t, media_type: "tv" }));

    // Interleave movie and TV results
    const combined = [];
    const maxLen = Math.max(movies.length, tvs.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < movies.length) combined.push(movies[i]);
      if (i < tvs.length) combined.push(tvs[i]);
    }
    return combined;
  });
}

// 5 pages of discover/movie (100 movies)
export function getAllMovies() {
  const pages = [];
  for (let page = 1; page <= 5; page++) {
    pages.push(getMovies(`${moviesURL}${page}`));
  }
  return Promise.all(pages).then((results) => results.flatMap((data) => (data && data.results) || []));
}

// 1 page of discover/movie for the home slider
export function getSlideMovies() {
  return getMovies(`${moviesURL}1`).then((data) => data.results || []);
}

export function getPopularCharacters() {
  return getCharacters(charactersURL).then((data) => data.results || []);
}

// 5 pages of popular TV (100 shows)
export function getAllPopularTVShows() {
  const pages = [];
  for (let page = 1; page <= 5; page++) {
    pages.push(getTVs(`${popularTVURL}${page}`));
  }
  return Promise.all(pages).then((results) => results.flatMap((res) => (res && res.results) || []));
}

export function searchTVShows(query) {
  return getTVs(`https://api.themoviedb.org/3/search/tv?query=${encodeURIComponent(query)}`).then(
    (data) => data.results || [],
  );
}

export function fetchMoviesByGenre(genreId) {
  if (!genreId || genreId === "all") {
    return getAllMovies();
  }
  const url = `https://api.themoviedb.org/3/discover/movie?with_genres=${genreId}&page=1`;
  return getMovies(url)
    .then((moviesData) => moviesData.results || [])
    .catch((err) => {
      console.error("Error fetching movies by genre:", err);
      return [];
    });
}

export function fetchTVShowsByGenre(genreId) {
  if (!genreId || genreId === "all") {
    return getAllPopularTVShows();
  }
  const pages = [];
  for (let page = 1; page <= 5; page++) {
    const url = `https://api.themoviedb.org/3/discover/tv?with_genres=${genreId}&sort_by=popularity.desc&page=${page}`;
    pages.push(getTVs(url));
  }
  return Promise.all(pages)
    .then((results) => results.flatMap((res) => (res && res.results) || []))
    .catch((err) => {
      console.error("Error fetching TV shows by genre:", err);
      return [];
    });
}
