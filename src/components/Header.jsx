
import { Link, NavLink } from 'react-router-dom';

export default function Header({ count }) {
  return (
    <header className="site-header">
      <Link to="/" className="logo">
        Marquee<span>.</span>
      </Link>

      <nav aria-label="Main navigation">
        <NavLink to="/" end>
          Search
        </NavLink>

        <NavLink to="/favorites">
          Favorites <b>{count}</b>
        </NavLink>
      </nav>
    </header>
  );
}
