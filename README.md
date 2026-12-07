# Flixo (React)

React version of the Flixo movies & TV shows website.

## Run it

```bash
npm i
npm start
```

The site opens at http://localhost:3000.

## Build for production

```bash
npm run build
npm run preview
```

## Project structure

```
public/
  css/styleDark.css, css/styleLight.css   original stylesheets (unchanged, swapped by the theme button)
  Images/                                 original images
src/
  main.jsx            entry point
  App.jsx             routes
  context/            theme, hamburger menu and search state shared by every page
  api/                TMDB requests (was js/get*.js)
  components/         Navbar, HamburgerMenu, MobileSearch, VideoPopup, Footer, ...
  pages/              Home, Movies, TVShows, Movie, TV, Character, Wishlist
```

## Pages

| Old file        | New URL                 |
| --------------- | ----------------------- |
| index.html      | `/`                     |
| movies.html     | `/movies`               |
| tvshows.html    | `/tvshows`              |
| movie.html?id=  | `/movie?id=`            |
| tv.html?id=     | `/tv?id=`               |
| character.html  | `/character?id=`        |
| wishlist.html   | `/wishlist`             |

The old `.html` URLs (e.g. `/movie.html?id=550`) still work too.
