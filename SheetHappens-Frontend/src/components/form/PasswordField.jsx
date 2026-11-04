// Password <input> with a show/hide toggle, sharing the same .field markup
// as the rest of the form fields so it drops straight into login/signup.
import { useState } from 'react';

/**
 * "Show password" eye icon.
 *
 * @returns {JSX.Element} The SVG icon.
 */
function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/**
 * "Hide password" crossed-out eye icon.
 *
 * @returns {JSX.Element} The SVG icon.
 */
function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.9 10.9 0 0 1 12 20c-7 0-11-8-11-8a20.3 20.3 0 0 1 5.06-5.94M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 8 11 8a20.3 20.3 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

// showLabel/hideLabel default to English so every existing call site keeps
// working untranslated; a caller inside a translated page passes its own
// t('common.showPassword')/t('common.hidePassword') the same way it already
// passes a translated `label` — this component has no LanguageContext
// dependency of its own, so it stays usable (and testable) without a
// <LanguageProvider> ancestor.
/**
 * Labelled password input with a button to show or hide what was typed.
 *
 * @param {object} props
 * @param {string} props.id - Input id, also used by the label.
 * @param {string} props.label - Field label.
 * @param {string} [props.error] - Validation message shown under the field.
 * @param {string} [props.showLabel] - Accessible label of the toggle when the password is hidden.
 * @param {string} [props.hideLabel] - Accessible label of the toggle when the password is visible.
 * @param {...object} props.inputProps - Any other props, passed to the <input>.
 * @returns {JSX.Element} The password field.
 */
export default function PasswordField({ id, label, error, showLabel = 'Show password', hideLabel = 'Hide password', ...inputProps }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password-field-wrap">
        <input id={id} type={visible ? 'text' : 'password'} className="field-input" {...inputProps} />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
