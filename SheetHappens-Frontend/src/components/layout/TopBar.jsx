// Persistent top navigation bar, shown on every page inside <MainLayout>.
// Its right-hand side swaps between "Log in / Sign up" and an
// avatar (a link to /settings) + "Log out" depending on auth state.
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Emblem from './Emblem';

/**
 * Top navigation bar with the brand, the page links and either the log in / sign up buttons or the user's avatar and log out button.
 *
 * @returns {JSX.Element} The page header.
 */
export default function TopBar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  /**
   * Sends the user to the landing page, then ends the session.
   *
   * @returns {void}
   */
  const handleLogout = () => {
    // Navigate away from whatever (possibly protected) route we're on
    // *before* clearing the session, so <ProtectedRoute> never gets a
    // chance to redirect to /login first — logging out should always
    // land on the landing page, not flash the login screen on the way.
    navigate('/', { replace: true });
    logout();
  };

  /**
   * Builds the CSS class of a navigation link, highlighting the active one.
   *
   * @param {{isActive: boolean}} state - NavLink state.
   * @returns {string} The class names for the link.
   */
  const navLinkClass = ({ isActive }) => `topbar-nav-link${isActive ? ' active' : ''}`;
  const initials = user?.name?.trim()?.charAt(0)?.toUpperCase() || '?';

  return (
    <header className="topbar">
      <NavLink to="/" className="topbar-brand" end>
        <Emblem size={36} className="brand-mark" />
        <div className="brand-text">
          <b>Sheet Happens</b>
          <span>{t('nav.brandTagline')}</span>
        </div>
      </NavLink>

      <nav className="topbar-nav">
        <NavLink to="/" className={navLinkClass} end>
          {t('nav.home')}
        </NavLink>
        <NavLink to="/preview-characters" className={navLinkClass}>
          {t('nav.samples')}
        </NavLink>
        <NavLink to="/rules" className={navLinkClass}>
          {t('nav.rules')}
        </NavLink>
        {isAuthenticated && (
          <>
            <NavLink to="/dashboard" className={navLinkClass}>
              {t('nav.dashboard')}
            </NavLink>
            <NavLink to="/create" className={navLinkClass}>
              {t('nav.newCharacter')}
            </NavLink>
          </>
        )}
      </nav>

      <div className="topbar-right">
        {isAuthenticated ? (
          <>
            <NavLink to="/settings" className="topbar-avatar" title={t('nav.settings')} aria-label={t('nav.settings')}>
              {initials}
            </NavLink>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
              {t('nav.logOut')}
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="btn btn-ghost btn-sm">
              {t('nav.logIn')}
            </NavLink>
            <NavLink to="/signup" className="btn btn-primary btn-sm">
              {t('nav.signUp')}
            </NavLink>
          </>
        )}
      </div>
    </header>
  );
}
