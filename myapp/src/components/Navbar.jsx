import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { Menu, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import Logo from './Logo';

const USER_LINKS = [
  { to: '/plan', label: 'My plan' },
  { to: '/exercises', label: 'Exercises' },
  { to: '/meals', label: 'Meals' },
  { to: '/progress', label: 'Progress' },
  { to: '/saved', label: 'Saved' },
  { to: '/profile', label: 'Profile' },
];

export default function Navbar() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const handleLogout = () => {
    close();
    signOut(auth);
  };

  return (
    <nav className="navbar" aria-label="Main">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" onClick={close}>
          <Logo /> GymWeb
        </Link>
        <button
          type="button"
          className="navbar__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <ul id="main-menu" className={open ? 'navbar__menu navbar__menu--open' : 'navbar__menu'}>
          {user && (
            <>
              {USER_LINKS.map(({ to, label }) => (
                <li key={to}>
                  <NavLink to={to} className="navbar__link" onClick={close}>{label}</NavLink>
                </li>
              ))}
              <li className="navbar__account">
                <span className="navbar__email" title={user.email}>{user.email}</span>
                <button type="button" className="btn btn--small btn--ghost" onClick={handleLogout}>Log out</button>
              </li>
            </>
          )}
          {!user && !loading && (
            <>
              <li>
                <NavLink to="/login" className="navbar__link" onClick={close}>Log in</NavLink>
              </li>
              <li>
                <Link to="/register" className="btn btn--small btn--red" onClick={close}>Join now</Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
