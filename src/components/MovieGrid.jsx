
import { Link } from 'react-router-dom';
import Poster from './Poster';

export default function MovieGrid({
  movies = [],
  favorites = [],
  toggle
}) {
  if (!movies.length) {
    return (
      <div className="empty-results">
        <h3>No movies found</h3>
        <p>Try another title or change your filters.</p>
      </div>
    );
  }

  return (
    <div className="grid">
      {movies.map(movie => {
        const saved = favorites.some(
          item => item.imdbID === movie.imdbID
        );

        return (
          <article className="card" key={movie.imdbID}>
            <Link
              className="movie-link"
              to={`/movie/${movie.imdbID}`}
            >
              <Poster
                src={movie.Poster}
                title={movie.Title}
              />

              <h3>{movie.Title}</h3>

              <small>
                {movie.Year} · {movie.Type}
              </small>
            </Link>

            <button
              type="button"
              className={saved ? 'heart on' : 'heart'}
              onClick={() => toggle(movie)}
              aria-label={
                saved ? 'Remove favorite' : 'Add favorite'
              }
            >
              {saved ? '♥' : '♡'}
            </button>
          </article>
        );
      })}
    </div>
  );
}
