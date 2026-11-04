// Account settings — recreated from #page-profile in the mock-up
// (design/maquette/html/sheet-happens.html), plus a password-change form the
// mock-up didn't have (see AGENTS.md security note: current_password is now
// required server-side to change a password). The profile and password
// forms both save through PATCH /users/{user}, the slot counter reads
// GET /characters, the theme and language pickers save through
// PATCH /users/{user}/preferences (see ThemeContext/LanguageContext), and
// the danger zone deletes the account through DELETE /users/{user}.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCharacters } from '../api/characters';
import { ApiError } from '../api/client';
import PasswordField from '../components/form/PasswordField';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

// docs/CHARTE.md: up to five saved characters per account (same limit as
// the dashboard's slot counter).
const MAX_CHARACTER_SLOTS = 5;

/**
 * Turn a caught error into a message for the user. apiFetch always throws
 * ApiError, so anything else is a genuine bug elsewhere.
 * @param {unknown} error
 * @param {(key: string) => string} t
 * @returns {string}
 */
function errorMessage(error, t) {
  return error instanceof ApiError ? error.message : t('common.genericError');
}

/**
 * Profile card: name, email and home table, saved to the database.
 */
function ProfileCard() {
  const { user, updateProfile } = useAuth();
  const { t } = useLanguage();
  // name and email are always set (the API requires both); home_table may be null.
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    home_table: user.home_table ?? '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const initial = user.name.trim().charAt(0).toUpperCase();
  const memberSince = user.created_at ? new Date(user.created_at).getFullYear() : null;

  /**
   * Stores a changed profile field and clears the "saved" message.
   *
   * @param {Event} event - Input change event.
   * @returns {void}
   */
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setStatus(null);
  }

  /**
   * Saves the profile and shows a confirmation, or the API's errors.
   *
   * @param {Event} event - Form submit event.
   * @returns {Promise<void>}
   */
  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setStatus(null);
    setIsSaving(true);

    try {
      // An emptied home table is stored as null, not as an empty string.
      await updateProfile({ ...form, home_table: form.home_table.trim() || null });
      setStatus(t('settings.profile.saved'));
    } catch (caughtError) {
      setError(errorMessage(caughtError, t));
      setFieldErrors(caughtError instanceof ApiError ? (caughtError.errors ?? {}) : {});
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div className="profile-head">
        <div className="profile-avatar" aria-hidden="true">
          {initial}
        </div>
        <div>
          <div className="profile-name">{user.name}</div>
          {memberSince && <div className="profile-sub">{t('settings.profile.memberSince', { year: memberSince })}</div>}
        </div>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      <div className="field">
        <label htmlFor="settings-name">{t('settings.profile.displayName')}</label>
        <input
          id="settings-name"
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
        <label htmlFor="settings-email">{t('settings.profile.email')}</label>
        <input
          id="settings-email"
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

      <div className="field">
        <label htmlFor="settings-home-table">{t('settings.profile.homeTable')}</label>
        <input
          id="settings-home-table"
          name="home_table"
          type="text"
          className="field-input"
          value={form.home_table}
          onChange={handleChange}
          placeholder={t('settings.profile.homeTablePlaceholder')}
          maxLength={255}
        />
        {fieldErrors.home_table && <span className="field-error">{fieldErrors.home_table[0]}</span>}
      </div>

      <button type="submit" className="btn btn-primary btn-block" disabled={isSaving}>
        {isSaving ? t('settings.profile.saving') : t('settings.profile.save')}
      </button>
      {status && (
        <span className="settings-status" role="status">
          {status}
        </span>
      )}
    </form>
  );
}

/**
 * Password change, kept as its own form (not merged into the profile form)
 * because the API only asks for "current_password" when a new password is
 * actually being set — UpdateUserRequest still requires name/email on every
 * PATCH, so those are sent along from the current user rather than shown
 * again as editable fields here.
 */
function PasswordCard() {
  const { user, updateProfile } = useAuth();
  const { t } = useLanguage();
  const initialForm = { current_password: '', password: '', password_confirmation: '' };
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  /**
   * Stores a changed password field and clears the "saved" message.
   *
   * @param {Event} event - Input change event.
   * @returns {void}
   */
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setStatus(null);
  }

  /**
   * Changes the password, then empties the form; shows the API's errors if it fails.
   *
   * @param {Event} event - Form submit event.
   * @returns {Promise<void>}
   */
  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setStatus(null);
    setIsSaving(true);

    try {
      await updateProfile({ name: user.name, email: user.email, home_table: user.home_table ?? null, ...form });
      setStatus(t('settings.password.saved'));
      setForm(initialForm);
    } catch (caughtError) {
      setError(errorMessage(caughtError, t));
      setFieldErrors(caughtError instanceof ApiError ? (caughtError.errors ?? {}) : {});
    } finally {
      setIsSaving(false);
    }
  }

  const canSubmit = form.current_password !== '' && form.password !== '' && form.password_confirmation !== '';

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div className="block-title">{t('settings.password.title')}</div>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      <PasswordField
        id="settings-current-password"
        name="current_password"
        label={t('settings.password.current')}
        showLabel={t('common.showPassword')}
        hideLabel={t('common.hidePassword')}
        value={form.current_password}
        onChange={handleChange}
        autoComplete="current-password"
        required
        error={fieldErrors.current_password?.[0]}
      />
      <PasswordField
        id="settings-new-password"
        name="password"
        label={t('settings.password.new')}
        showLabel={t('common.showPassword')}
        hideLabel={t('common.hidePassword')}
        value={form.password}
        onChange={handleChange}
        autoComplete="new-password"
        required
        error={fieldErrors.password?.[0]}
      />
      <PasswordField
        id="settings-new-password-confirmation"
        name="password_confirmation"
        label={t('settings.password.confirm')}
        showLabel={t('common.showPassword')}
        hideLabel={t('common.hidePassword')}
        value={form.password_confirmation}
        onChange={handleChange}
        autoComplete="new-password"
        required
      />

      <button type="submit" className="btn btn-primary btn-block" disabled={isSaving || !canSubmit}>
        {isSaving ? t('settings.password.saving') : t('settings.password.submit')}
      </button>
      {status && (
        <span className="settings-status" role="status">
          {status}
        </span>
      )}
    </form>
  );
}

/**
 * Theme picker from the mock-up. Picking a palette applies it app-wide right
 * away and saves it to the account's preferences (see ThemeContext); a
 * failed save reverts the pick and shows the error here.
 */
function AppearanceCard() {
  const { theme: activeTheme, themes, setTheme, isSaving, error } = useTheme();
  const { t } = useLanguage();

  return (
    <div className="card">
      <div className="block-title">{t('settings.appearance.title')}</div>
      <p className="card-note">{t('settings.appearance.note')}</p>
      {error && (
        <div className="auth-error" role="alert">
          {errorMessage(error, t)}
        </div>
      )}
      <div className="swatch-picker">
        {themes.map((theme) => (
          <button
            type="button"
            key={theme.key}
            className={`swatch-opt${theme.key === activeTheme ? ' active' : ''}`}
            aria-pressed={theme.key === activeTheme}
            disabled={isSaving}
            onClick={() => setTheme(theme.key)}
          >
            <span className="swatch-dots" aria-hidden="true">
              {theme.swatches.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </span>
            <span>
              <span className="swatch-name">{theme.name}</span>
              <span className="swatch-sub">{theme.sub}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Language picker: switches every translated string across the app right
 * away and saves the choice to the account's preferences (see
 * LanguageContext) — the same optimistic-apply/rollback flow as
 * AppearanceCard above, for the sibling `language` preference field.
 */
function LanguageCard() {
  const { language: activeLanguage, languages, setLanguage, isSaving, error, t } = useLanguage();

  return (
    <div className="card">
      <div className="block-title">{t('settings.language.title')}</div>
      <p className="card-note">{t('settings.language.note')}</p>
      {error && (
        <div className="auth-error" role="alert">
          {errorMessage(error, t)}
        </div>
      )}
      <div className="swatch-picker">
        {languages.map((language) => (
          <button
            type="button"
            key={language.key}
            className={`swatch-opt${language.key === activeLanguage ? ' active' : ''}`}
            aria-pressed={language.key === activeLanguage}
            disabled={isSaving}
            onClick={() => setLanguage(language.key)}
          >
            <span className="swatch-name">{language.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * How many of the account's character slots are in use.
 */
function CharacterSlotsCard() {
  const { t } = useLanguage();
  const [slotsUsed, setSlotsUsed] = useState(null);
  // The raw caught error, translated at render time (not inside the effect
  // below) so a later language change doesn't need this effect in its
  // dependencies and re-trigger a fetch that already succeeded or failed.
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    // Only the total is needed, which the paginated response's meta carries.
    getCharacters({ per_page: 1 })
      .then((response) => {
        if (!cancelled) setSlotsUsed(response.meta?.total ?? response.data.length);
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="card">
      <div className="block-title">{t('settings.characterSlots.title')}</div>
      {loadError && (
        <p className="field-error" role="alert">
          {errorMessage(loadError, t)}
        </p>
      )}
      {slotsUsed === null && !loadError && <p className="card-note">{t('settings.characterSlots.counting')}</p>}
      {slotsUsed !== null && (
        <>
          <p className="card-note">{t('settings.characterSlots.used', { used: slotsUsed, max: MAX_CHARACTER_SLOTS })}</p>
          <div className="slot-bar-row">
            <div className="slot-pips" aria-hidden="true">
              {Array.from({ length: MAX_CHARACTER_SLOTS }, (_, index) => (
                <i key={index} className={index < slotsUsed ? 'filled' : undefined} />
              ))}
            </div>
            <span className="slot-count">{t('settings.characterSlots.ratio', { used: slotsUsed, max: MAX_CHARACTER_SLOTS })}</span>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Account deletion, confirmed with the current password.
 */
function DangerZoneCard() {
  const { deleteAccount } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  /**
   * Closes the deletion confirmation and clears the typed password and error.
   *
   * @returns {void}
   */
  function handleCancel() {
    setIsConfirming(false);
    setShowConfirmDialog(false);
    setPassword('');
    setError(null);
  }

  /**
   * Deletes the account with the typed password, then goes to the landing page.
   * Shows the error (e.g. wrong password) if it fails.
   *
   * @param {Event} event - Form submit event.
   * @returns {Promise<void>}
   */
  async function handleDelete(event) {
    event.preventDefault();
    setError(null);
    setIsDeleting(true);

    try {
      await deleteAccount(password, { onDeleted: () => navigate('/', { replace: true }) });
    } catch (caughtError) {
      // DeleteUserRequest reports a wrong password on "current_password".
      setError(caughtError instanceof ApiError ? (caughtError.errors?.current_password?.[0] ?? caughtError.message) : errorMessage(caughtError, t));
      setIsDeleting(false);
    }
  }

  return (
    <div className="card danger-zone">
      <div className="block-title">{t('settings.dangerZone.title')}</div>
      <p className="card-note">{t('settings.dangerZone.note')}</p>

      {showConfirmDialog && !isConfirming && (
        <div className="confirm-dialog" role="alertdialog" aria-labelledby="confirm-delete-prompt">
          <p id="confirm-delete-prompt">{t('settings.dangerZone.confirmPrompt')}</p>
          <div className="danger-zone-actions">
            <button type="button" className="btn btn-danger btn-sm" onClick={() => setIsConfirming(true)}>
              {t('settings.dangerZone.confirmYes')}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleCancel}>
              {t('settings.dangerZone.confirmNo')}
            </button>
          </div>
        </div>
      )}

      {isConfirming ? (
        <form onSubmit={handleDelete} noValidate>
          <PasswordField
            id="settings-delete-password"
            name="current_password"
            label={t('settings.dangerZone.confirmPassword')}
            showLabel={t('common.showPassword')}
            hideLabel={t('common.hidePassword')}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            error={error}
          />
          <div className="danger-zone-actions">
            <button type="submit" className="btn btn-danger btn-sm" disabled={isDeleting || password === ''}>
              {isDeleting ? t('settings.dangerZone.deleting') : t('settings.dangerZone.deleteAccount')}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleCancel} disabled={isDeleting}>
              {t('settings.dangerZone.cancel')}
            </button>
          </div>
        </form>
      ) : !showConfirmDialog ? (
        <button type="button" className="btn btn-danger btn-sm" onClick={() => setShowConfirmDialog(true)}>
          {t('settings.dangerZone.trigger')}
        </button>
      ) : null}
    </div>
  );
}

/**
 * Settings page (/settings): profile, password, theme, language, character slots and account deletion.
 *
 * @returns {JSX.Element} The settings page.
 */
export default function SettingsPage() {
  const { t } = useLanguage();

  return (
    <div className="settings-page">
      <div className="page-head">
        <div>
          <h1>{t('settings.title')}</h1>
          <p>{t('settings.subtitle')}</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="settings-column">
          <ProfileCard />
          <PasswordCard />
        </div>
        <div className="settings-column">
          <AppearanceCard />
          <LanguageCard />
          <CharacterSlotsCard />
          <DangerZoneCard />
        </div>
      </div>
    </div>
  );
}
