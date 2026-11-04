// Login form. On success, redirects either back to the page the user was
// trying to reach (kept in location.state.from by <ProtectedRoute>) or
// to the dashboard by default.
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ApiError } from '../api/client';
import PasswordField from '../components/form/PasswordField';

const initialForm = { email: '', password: '' };

/**
 * Login page (/login). After logging in, returns to the page the user wanted, or the dashboard.
 *
 * @returns {JSX.Element} The login form.
 */
export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState(null);
  // Laravel validation errors, keyed by field name, e.g. { email: ['...'] }.
  // AuthController::login itself only ever returns a generic 401 message
  // (by design, so it doesn't reveal which field was wrong), but
  // LoginUserRequest can still 422 on a malformed email before that.
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Stores a changed form field.
   *
   * @param {Event} event - Input change event.
   * @returns {void}
   */
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  /**
   * Submits the login form and shows the API's errors if it fails.
   *
   * @param {Event} event - Form submit event.
   * @returns {Promise<void>}
   */
  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login(form);
      const redirectTo = location.state?.from?.pathname ?? '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        setError(caughtError.message);
        setFieldErrors(caughtError.errors ?? {});
      } else {
        // apiFetch always throws ApiError, so this only catches a genuine
        // bug elsewhere (e.g. login() rejecting for an unrelated reason).
        setError(t('common.genericError'));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="card auth-card">
      <h1>{t('login.title')}</h1>
      <p>{t('login.subtitle')}</p>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="email">{t('login.emailLabel')}</label>
          <input
            id="email"
            name="email"
            type="email"
            className="field-input"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email[0]}</span>}
        </div>

        <PasswordField
          id="password"
          name="password"
          label={t('login.passwordLabel')}
          showLabel={t('common.showPassword')}
          hideLabel={t('common.hidePassword')}
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
          error={fieldErrors.password?.[0]}
        />

        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? t('login.loggingIn') : t('login.submit')}
        </button>
      </form>

      <p className="auth-switch">
        {t('login.noAccount')} <Link to="/signup">{t('login.signUpLink')}</Link>
      </p>
    </div>
  );
}
