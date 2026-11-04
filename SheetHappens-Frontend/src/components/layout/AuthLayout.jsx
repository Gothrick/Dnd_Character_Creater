// Minimal shell for login/signup: a back-to-home link, a brand link, and a
// centered card, no top nav (there's nothing to navigate to yet).
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import PageTransition from './PageTransition';

/**
 * Layout for the login and signup pages: back link, brand and the routed page, without the top bar.
 *
 * @returns {JSX.Element} The auth page shell.
 */
export default function AuthLayout() {
  const { t } = useLanguage();

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back">
        &larr; {t('nav.backToHome')}
      </Link>
      <Link to="/" className="auth-brand">
        <div className="brand-mark">SH</div>
        <span>Sheet Happens</span>
      </Link>
      <PageTransition />
    </div>
  );
}
