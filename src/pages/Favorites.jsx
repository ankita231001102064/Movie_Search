
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MovieGrid from '../components/MovieGrid';

export default function Favorites({
  favorites,
  toggle,
  clearFavorites
}) {
  const [filter, setFilter] = useState('');
  const [sort, setSort] = useState('recent');

  const shown = useMemo(() => {
    const list = favorites.filter(movie =>
      movie.Title.toLowerCase().includes(
        filter.trim().toLowerCase()
      )
    );

    if (sort === 'title') {
      list.sort((a, b) =>
        a.Title.localeCompare(b.Title)
      );
    }

    if (sort === 'year') {
      list.sort((a, b) =>
        parseInt(b.Year, 10) - parseInt(a.Year, 10)
      );
    }

    return list;
  }, [favorites, filter, sort]);

  if (!favorites.length) {
    return (
      <section className="empty-state">
        <p className="eyebrow">YOUR COLLECTION</p>
        <h2>No favourites yet</h2>
        <p className="note">
          Search movies and tap the heart to save them.
        </p>
        <Link className="btn" to="/">
          Discover Movies
        </Link>
      </section>
    );
  }

  return (
    <section className="favorites-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR PERSONAL WATCHLIST</p>
          <h2>Your Favorites ({favorites.length})</h2>
        </div>

        <button
          className="clear-button"
          onClick={() => {
            if (window.confirm('Clear all favorites?')) {
              clearFavorites();
            }
          }}
        >
          Clear All
        </button>
      </div>

      <div className="favorite-tools">
        <input
          value={filter}
          onChange={event => setFilter(event.target.value)}
          placeholder="Search favorites..."
        />

        <label>
          Sort by
          <select
            value={sort}
            onChange={event => setSort(event.target.value)}
          >
            <option value="recent">Recently Added</option>
            <option value="title">Title A-Z</option>
            <option value="year">Newest Year</option>
          </select>
        </label>
      </div>

      {shown.length ? (
        <MovieGrid
          movies={shown}
          favorites={favorites}
          toggle={toggle}
        />
      ) : (
        <p className="note">
          No matching favorite movies found.
        </p>
      )}
    </section>
  );
}
