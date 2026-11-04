// Guards routes that require a logged-in user (e.g. the dashboard).
// Unauthenticated visitors are redirected to /login, and the page they
// tried to reach is kept in location state so LoginPage can send them
// back after a successful login.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Route guard for pages that need a logged-in user: visitors are redirected to /login,
 * with the page they wanted kept in the location state.
 *
 * @returns {JSX.Element} A loading message, a redirect, or the nested route.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <p className="auth-loading">Loading…</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
