// Guards routes meant only for logged-out visitors (login, signup).
// Already-authenticated users are sent straight to the dashboard instead
// of seeing a login form again.
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Route guard for guest-only pages (login, signup): logged-in users are redirected to the dashboard.
 *
 * @returns {JSX.Element} A loading message, a redirect, or the nested route.
 */
export default function GuestRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <p className="auth-loading">Loading…</p>;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
