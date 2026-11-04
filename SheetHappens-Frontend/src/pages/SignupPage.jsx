// Signup form. Matches RegisterUserRequest's validated fields (name,
// email, password, password_confirmation). AuthContext.register() takes
// care of logging in right after account creation, since the register
// endpoint itself doesn't issue a token.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ApiError } from '../api/client';
import PasswordField from '../components/form/PasswordField';

const initialForm = { name: '', email: '', password: '', password_confirmation: '' };

/**
 * Signup page (/signup). Creates the account, logs in and goes to the dashboard.
 *
 * @returns {JSX.Element} The signup form.
 */
export default function SignupPage() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState(null);
  // Laravel validation errors, keyed by field name, e.g. { email: ['...'] }.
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
   * Submits the signup form and shows the API's errors if it fails.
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
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        setError(caughtError.message);
        setFieldErrors(caughtError.errors ?? {});
      } else {
        // apiFetch always throws ApiError, so this only catches a genuine
        // bug elsewhere (e.g. register() rejecting for an unrelated reason).
        setError(t('common.genericError'));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="card auth-card">
      <h1>{t('signup.title')}</h1>
      <p>{t('signup.subtitle')}</p>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">{t('signup.nameLabel')}</label>
          <input
            id="name"
            name="name"
            type="text"
            className="field-input"
            value={form.name}
            onChange={handleChange}
            autoComplete="name"
            required
          />
          {fieldErrors.name && <span className="field-error">{fieldErrors.name[0]}</span>}
        </div>

        <div className="field">
          <label htmlFor="email">{t('signup.emailLabel')}</label>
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
          label={t('signup.passwordLabel')}
          showLabel={t('common.showPassword')}
          hideLabel={t('common.hidePassword')}
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          required
          error={fieldErrors.password?.[0]}
        />

        <PasswordField
          id="password_confirmation"
          name="password_confirmation"
          label={t('signup.confirmPasswordLabel')}
          showLabel={t('common.showPassword')}
          hideLabel={t('common.hidePassword')}
          value={form.password_confirmation}
          onChange={handleChange}
          autoComplete="new-password"
          required
        />

        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? t('signup.creatingAccount') : t('signup.submit')}
        </button>
      </form>

      <p className="auth-switch">
        {t('signup.hasAccount')} <Link to="/login">{t('signup.logInLink')}</Link>
      </p>
    </div>
  );
}
