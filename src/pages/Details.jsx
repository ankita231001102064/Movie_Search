
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { omdb } from '../api';
import Poster from '../components/Poster';

export default function Details({
  favorites,
  toggle,
  addRecent
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    setMovie(null);
    setError('');

    omdb(
      { i: id, plot: 'full' },
      controller.signal
    )
      .then(data => {
        setMovie(data);
        addRecent(data);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, [id, addRecent]);

  if (error) {
    return (
      <div className="error-panel">
        <h2>Movie details unavailable</h2>
        <p>{error}</p>
        <button className="btn" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="loading-area">
        <div className="spinner" />
        <p>Loading movie details...</p>
      </div>
    );
  }

  const saved = favorites.some(
    item => item.imdbID === id
  );

  const rating = Number.parseFloat(movie.imdbRating);
  const score = Number.isFinite(rating)
    ? Math.max(0, Math.min(10, rating))
    : 0;

  const fields = [
    ['Director', movie.Director],
    ['Writers', movie.Writer],
    ['Cast', movie.Actors],
    ['Language', movie.Language],
    ['Country', movie.Country],
    ['Released', movie.Released],
    ['Awards', movie.Awards],
    ['Box Office', movie.BoxOffice]
  ];

  return (
    <>
      <button
        className="back-button"
        onClick={() => navigate(-1)}
      >
        ← Back to Movies
      </button>

      <article className="details">
        <div className="details-poster">
          <Poster
            src={movie.Poster}
            title={movie.Title}
          />
        </div>

        <div className="details-content">
          <p className="eyebrow">
            {movie.Type || 'MOVIE'} DETAILS
          </p>

          <h1>{movie.Title}</h1>

          <p className="muted">
            {[
              movie.Year,
              movie.Rated,
              movie.Runtime,
              movie.Genre
            ].filter(value => value && value !== 'N/A').join(' · ')}
          </p>

          <div className="rating-summary">
            <div className="rating-number">
              ★ {movie.imdbRating || 'N/A'}
              <small>/10 IMDb</small>
            </div>

            <div
              className="meter"
              style={{ '--w': `${score * 10}%` }}
            >
              <i />
            </div>
          </div>

          {movie.Ratings?.length > 0 && (
            <ul className="ratings">
              {movie.Ratings.map(item => (
                <li key={item.Source}>
                  <b>{item.Value}</b>
                  <span>{item.Source}</span>
                </li>
              ))}
            </ul>
          )}

          <h3>Storyline</h3>

          <p className="plot">
            {movie.Plot && movie.Plot !== 'N/A'
              ? movie.Plot
              : 'No plot summary available.'}
          </p>

          <div className="detail-facts">
            {fields
              .filter(([, value]) => value && value !== 'N/A')
              .map(([label, value]) => (
                <p key={label}>
                  <b>{label}:</b> {value}
                </p>
              ))}
          </div>

          <div className="detail-actions">
            <button
              className="btn"
              onClick={() => toggle(movie)}
            >
              {saved
                ? '♥ Remove from Favorites'
                : '♡ Add to Favorites'}
            </button>

            <a
              className="btn secondary-btn"
              href={`https://www.imdb.com/title/${movie.imdbID}/`}
              target="_blank"
              rel="noreferrer"
            >
              View on IMDb ↗
            </a>
          </div>

          <Link className="text-link" to="/favorites">
            Go to your favorites
          </Link>
        </div>
      </article>
    </>
  );
}
