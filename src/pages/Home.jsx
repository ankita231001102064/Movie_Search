
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { omdb } from '../api';
import MovieGrid from '../components/MovieGrid';
import Pagination from '../components/Pagination';

const IDEAS = [
  'Batman',
  'Inception',
  'Avengers',
  'Dangal',
  'Interstellar'
];

export default function Home({ favorites, toggle, recent }) {
  const [params, setParams] = useSearchParams();

  const q = params.get('q') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [text, setText] = useState(q);
  const [type, setType] = useState(params.get('type') || '');
  const [year, setYear] = useState(params.get('year') || '');
  const [sort, setSort] = useState('relevance');

  const [result, setResult] = useState({
    movies: [],
    total: 0,
    loading: false,
    error: ''
  });

  useEffect(() => {
    setText(q);
  }, [q]);

  useEffect(() => {
    const value = text.trim();

    if (value === q) return;

    const timer = setTimeout(() => {
      const next = {};

      if (value) next.q = value;
      if (type) next.type = type;
      if (year) next.year = year;

      setParams(next, { replace: true });
    }, 450);

    return () => clearTimeout(timer);
  }, [text, q, type, year, setParams]);

  useEffect(() => {
    const controller = new AbortController();

    if (!q.trim()) {
      setResult({
        movies: [],
        total: 0,
        loading: false,
        error: ''
      });

      return () => controller.abort();
    }

    setResult(previous => ({
      ...previous,
      loading: true,
      error: ''
    }));

    const filters = {
      s: q,
      page: String(page)
    };

    if (type) filters.type = type;
    if (year) filters.y = year;

    omdb(filters, controller.signal)
      .then(data => {
        setResult({
          movies: data.Search || [],
          total: Number(data.totalResults) || 0,
          loading: false,
          error: ''
        });
      })
      .catch(error => {
        if (error.name !== 'AbortError') {
          setResult({
            movies: [],
            total: 0,
            loading: false,
            error: error.message
          });
        }
      });

    return () => controller.abort();
  }, [q, page, type, year]);

  const movies = useMemo(() => {
    const list = [...result.movies];

    if (sort === 'title') {
      list.sort((a, b) =>
        a.Title.localeCompare(b.Title)
      );
    }

    if (sort === 'year-new') {
      list.sort((a, b) =>
        parseInt(b.Year, 10) - parseInt(a.Year, 10)
      );
    }

    if (sort === 'year-old') {
      list.sort((a, b) =>
        parseInt(a.Year, 10) - parseInt(b.Year, 10)
      );
    }

    return list;
  }, [result.movies, sort]);

  const updateFilter = (key, value) => {
    const next = {};

    if (q) next.q = q;
    if (type && key !== 'type') next.type = type;
    if (year && key !== 'year') next.year = year;
    if (value) next[key] = value;

    setParams(next);
  };

  const goTo = nextPage => {
    const next = { q };

    if (type) next.type = type;
    if (year) next.year = year;
    if (nextPage > 1) next.page = String(nextPage);

    setParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <section className="hero">
        <p className="eyebrow">YOUR PERSONAL CINEMA</p>

        <h1>Now showing: anything</h1>

        <p className="hero-copy">
          Search movies, discover details and save your favourites.
        </p>

        <input
          value={text}
          onChange={event => setText(event.target.value)}
          placeholder="Type a movie title"
          aria-label="Search movies"
        />

        <div className="chips">
          {IDEAS.map(idea => (
            <button
              key={idea}
              onClick={() => setText(idea)}
            >
              {idea}
            </button>
          ))}
        </div>
      </section>

      {q ? (
        <section className="results-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE COLLECTION</p>
              <h2>Results for "{q}"</h2>
            </div>

            {!result.loading && (
              <span className="result-count">
                {result.total} titles
              </span>
            )}
          </div>

          <div className="filters">
            <label>
              Type
              <select
                value={type}
                onChange={event =>
                  updateFilter('type', event.target.value)
                }
              >
                <option value="">All types</option>
                <option value="movie">Movies</option>
                <option value="series">Series</option>
                <option value="episode">Episodes</option>
              </select>
            </label>

            <label>
              Year
              <input
                value={year}
                maxLength="4"
                inputMode="numeric"
                placeholder="Any year"
                onChange={event =>
                  updateFilter(
                    'year',
                    event.target.value.replace(/\D/g, '').slice(0, 4)
                  )
                }
              />
            </label>

            <label>
              Sort by
              <select
                value={sort}
                onChange={event => setSort(event.target.value)}
              >
                <option value="relevance">Relevance</option>
                <option value="title">Title A-Z</option>
                <option value="year-new">Newest year</option>
                <option value="year-old">Oldest year</option>
              </select>
            </label>
          </div>

          {result.loading ? (
            <div className="loading-area">
              <div className="spinner" />
              <p>Finding your next favourite...</p>
            </div>
          ) : result.error ? (
            <div className="error-panel">
              <h3>Search unavailable</h3>
              <p>{result.error}</p>
              <button
                className="btn"
                onClick={() => setParams({ q, ...(type ? { type } : {}), ...(year ? { year } : {}) })}
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <MovieGrid
                movies={movies}
                favorites={favorites}
                toggle={toggle}
              />

              <Pagination
                page={page}
                total={Math.min(100, Math.ceil(result.total / 10))}
                onChange={goTo}
              />
            </>
          )}
        </section>
      ) : (
        <section className="welcome-section">
          <div className="section-heading">
            <h2>Pick a title to begin</h2>
          </div>

          <p className="note">
            Try a popular search or enter any movie title above.
          </p>
        </section>
      )}

      {!q && recent.length > 0 && (
        <section className="recent-section">
          <div className="section-heading">
            <h2>Recently viewed</h2>
          </div>

          <MovieGrid
            movies={recent}
            favorites={favorites}
            toggle={toggle}
          />
        </section>
      )}
    </>
  );
}
