export const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization:
      "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI3YmNhYTZiZWVjMWI0MzIyYmM2NDZmZWQ1ZTNiN2E3ZCIsIm5iZiI6MTc3MDQ4MDIxNC4zOTMsInN1YiI6IjY5ODc2MjU2NDYzYWNmZDBjNTJjZTM1ZiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.2qlYITW6YDjwyK2bgh_Es1krbhP04qRW35am3sAoLBE",
  },
};

export const IMG_URL = "https://image.tmdb.org/t/p/w342";
export const IMG_URL_SMALL = "https://image.tmdb.org/t/p/w185";

export const moviesURL = "https://api.themoviedb.org/3/discover/movie?page=";
export const searchMoviesURL = "https://api.themoviedb.org/3/search/movie?query=";
export const searchTvURL = "https://api.themoviedb.org/3/search/tv?query=";
export const charactersURL = "https://api.themoviedb.org/3/person/popular";
export const genresURL = "https://api.themoviedb.org/3/genre/movie/list";
export const tvGenresURL = "https://api.themoviedb.org/3/genre/tv/list";
export const popularTVURL = "https://api.themoviedb.org/3/tv/popular?page=";
