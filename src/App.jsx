
import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Header from './components/Header';
import Home from './pages/Home';
import Details from './pages/Details';
import Favorites from './pages/Favorites';

function readStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [favorites, setFavorites] = useState(
    () => readStorage('marquee-favorites')
  );

  const [recent, setRecent] = useState(
    () => readStorage('marquee-recent')
  );

  const location = useLocation();

  useEffect(() => {
    try {
      localStorage.setItem(
        'marquee-favorites',
        JSON.stringify(favorites)
      );
    } catch {
      console.warn('Unable to save favorites.');
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'marquee-recent',
        JSON.stringify(recent)
      );
    } catch {
      console.warn('Unable to save recent movies.');
    }
  }, [recent]);

  const toggleFavorite = useCallback(movie => {
    if (!movie?.imdbID) return;

    setFavorites(previous => {
      const exists = previous.some(
        item => item.imdbID === movie.imdbID
      );

      if (exists) {
        return previous.filter(
          item => item.imdbID !== movie.imdbID
        );
      }

      return [
        {
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Poster: movie.Poster,
          Type: movie.Type
        },
        ...previous
      ];
    });
  }, []);

  const addRecent = useCallback(movie => {
    if (!movie?.imdbID) return;

    setRecent(previous => [
      {
        imdbID: movie.imdbID,
        Title: movie.Title,
        Year: movie.Year,
        Poster: movie.Poster,
        Type: movie.Type
      },
      ...previous.filter(
        item => item.imdbID !== movie.imdbID
      )
    ].slice(0, 12));
  }, []);

  const clearFavorites = () => setFavorites([]);

  const shared = {
    favorites,
    toggle: toggleFavorite
  };

  return (
    <>
      <Header count={favorites.length} />

      <main key={location.pathname} className="page">
        <Routes>
          <Route
            path="/"
            element={
              <Home
                {...shared}
                recent={recent}
              />
            }
          />

          <Route
            path="/movie/:id"
            element={
              <Details
                {...shared}
                addRecent={addRecent}
              />
            }
          />

          <Route
            path="/favorites"
            element={
              <Favorites
                {...shared}
                clearFavorites={clearFavorites}
              />
            }
          />

          <Route
            path="*"
            element={
              <section className="empty-state">
                <h2>Page Not Found</h2>
                <p>Sorry, this page does not exist.</p>
              </section>
            }
          />
        </Routes>
      </main>

      <footer className="footer">
        MARQUEE
        <span>Discover your next favourite film.</span>
      </footer>
    </>
  );
}
