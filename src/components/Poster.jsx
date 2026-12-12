
import { useState } from 'react';

export default function Poster({ src, title = 'Movie poster' }) {
  const [failed, setFailed] = useState(false);

  if (!src || src === 'N/A' || failed) {
    return (
      <div className="poster empty">
        <span>✦</span>
        <small>{title}</small>
        <em>Poster unavailable</em>
      </div>
    );
  }

  return (
    <img
      className="poster"
      src={src}
      alt={`${title} poster`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
