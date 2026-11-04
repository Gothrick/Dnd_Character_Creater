// Fades each routed page in on mount. Keyed by pathname so navigating
// between routes re-triggers the animation instead of only firing once.
// Opacity-only (no transform) — see .page-transition in layout.css for why.
import { useLocation, useOutlet } from 'react-router-dom';

/**
 * Renders the current route's page inside a fade-in wrapper, replayed on every navigation.
 *
 * @returns {JSX.Element} The routed page wrapped in the transition container.
 */
export default function PageTransition() {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <div key={location.pathname} className="page-transition">
      {outlet}
    </div>
  );
}
