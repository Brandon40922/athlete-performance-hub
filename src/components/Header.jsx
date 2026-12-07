import { useState } from 'react';

import {
  NavLink,
  Link,
  useNavigate,
} from 'react-router-dom';

import {
  Dumbbell,
  LayoutDashboard,
  Users,
  LogOut,
  UserCircle,
  Menu,
  X,
} from 'lucide-react';

import { useAuth } from '../contexts/AuthContext';

function Header() {
  const {
    user,
    isAuthenticated,
    loading,
    logout,
  } = useAuth();

  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    setLoggingOut(true);
    setError('');

    try {
      await logout();

      closeMenu();

      navigate('/login', {
        replace: true,
      });
    } catch {
      setError('Unable to log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  }

  function navClass({ isActive }) {
    return isActive
      ? 'nav-link active'
      : 'nav-link';
  }

  return (
    <header className="site-header">
      <div className="auth-header-container">

        <Link
          to={isAuthenticated ? '/' : '/login'}
          className="auth-header-brand"
          onClick={closeMenu}
        >
          <Dumbbell size={28} />

          <span>Athlete Performance Hub</span>
        </Link>

        {!loading && (
          <>
            <button
              type="button"
              className="mobile-menu-toggle"
              aria-label={
                menuOpen
                  ? 'Close navigation menu'
                  : 'Open navigation menu'
              }
              aria-expanded={menuOpen}
              aria-controls="main-navigation"
              onClick={() =>
                setMenuOpen(previous => !previous)
              }
            >
              {menuOpen ? (
                <X size={25} />
              ) : (
                <Menu size={25} />
              )}
            </button>

            <nav
              id="main-navigation"
              aria-label="Main navigation"
              className={
                menuOpen
                  ? 'auth-navigation open'
                  : 'auth-navigation'
              }
            >
              {isAuthenticated ? (
                <>
                  <NavLink
                    to="/"
                    end
                    className={navClass}
                    onClick={closeMenu}
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </NavLink>

                  <NavLink
                    to="/workouts"
                    className={navClass}
                    onClick={closeMenu}
                  >
                    <Dumbbell size={18} />
                    Workouts
                  </NavLink>

                  <NavLink
                    to="/team"
                    className={navClass}
                    onClick={closeMenu}
                  >
                    <Users size={18} />
                    Team
                  </NavLink>

                  <div className="header-user">
                    <UserCircle size={21} />

                    <span>{user?.name}</span>
                  </div>

                  <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    <LogOut size={17} />

                    {loggingOut
                      ? 'Logging out...'
                      : 'Logout'}
                  </button>
                </>
              ) : (
                <>
                  <NavLink
                    to="/login"
                    className={navClass}
                    onClick={closeMenu}
                  >
                    Login
                  </NavLink>

                  <NavLink
                    to="/register"
                    className={navClass}
                    onClick={closeMenu}
                  >
                    Register
                  </NavLink>
                </>
              )}
            </nav>
          </>
        )}
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </header>
  );
}

export default Header;