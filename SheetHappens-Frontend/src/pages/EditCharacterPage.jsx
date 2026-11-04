// Edit page for a saved character: its name, alignment, appearance,
// personality and current hit points, plus deleting it. Race and class stay
// locked after creation (they drive every other rule on the sheet — the
// client asked to keep them fixed). The maximum hit points are computed by
// the backend from class, Constitution and level (see "Hit points" in
// SheetHappens-Backend/docs/API.md), so they're shown read-only; the API
// rejects a current value above them, and this page flags one in red first.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteCharacter, getCharacter, updateCharacter } from '../api/characters';
import { ApiError } from '../api/client';
import InfoTip from '../components/character/InfoTip';
import { useLanguage } from '../context/LanguageContext';
import { ALIGNMENTS } from '../lib/alignments';

// Free-text fields, each with the wizard label it reuses.
const TEXT_FIELDS = [
  { name: 'appearance', labelKey: 'wizard.details.appearanceLabel', rows: 3 },
  { name: 'personality_traits', labelKey: 'wizard.background.personalityTraitsLabel', rows: 2 },
  { name: 'ideals', labelKey: 'wizard.background.idealsLabel', rows: 2 },
  { name: 'bonds', labelKey: 'wizard.background.bondsLabel', rows: 2 },
  { name: 'flaws', labelKey: 'wizard.background.flawsLabel', rows: 2 },
];

/**
 * Parses the current-hit-points field: a whole number from 0 to max.
 * @param {string} value - raw input value.
 * @param {number} max
 * @returns {number|null} the parsed value, or null when out of range.
 */
function parseCurrentHitPoints(value, max) {
  if (!/^\d+$/.test(value.trim())) return null;
  const parsed = Number(value);
  return parsed <= max ? parsed : null;
}

/**
 * The form's initial values from a character response.
 * @param {object} character - CharacterResource data.
 */
function formFromCharacter(character) {
  return {
    name: character.name ?? '',
    alignment: character.alignment ?? '',
    appearance: character.appearance ?? '',
    personality_traits: character.personality_traits ?? '',
    ideals: character.ideals ?? '',
    bonds: character.bonds ?? '',
    flaws: character.flaws ?? '',
    currentHitPoints: String(character.hit_points.current),
  };
}

/**
 * Deleting the character, behind an inline confirmation (same pattern as
 * account deletion in Settings). Returns to the dashboard afterwards.
 * @param {{ character: { id: number, name: string } }} props
 */
function DeleteCharacterCard({ character }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Deletes the character and goes back to the dashboard; shows an error if it fails.
   *
   * @returns {Promise<void>}
   */
  async function handleDelete() {
    setError(null);
    setIsDeleting(true);
    try {
      await deleteCharacter(character.id);
      navigate('/dashboard', { replace: true });
    } catch (caughtError) {
      setError(caughtError instanceof ApiError ? caughtError.message : t('editCharacter.deleteError'));
      setIsDeleting(false);
    }
  }

  return (
    <div className="card danger-zone">
      <div className="block-title">{t('editCharacter.deleteTitle')}</div>
      <p className="card-note">{t('editCharacter.deleteNote')}</p>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {isConfirming ? (
        <div className="confirm-dialog" role="alertdialog" aria-labelledby="confirm-delete-character">
          <p id="confirm-delete-character">{t('editCharacter.deleteConfirm', { name: character.name })}</p>
          <div className="danger-zone-actions">
            <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? t('editCharacter.deleting') : t('editCharacter.deleteYes')}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setIsConfirming(false)} disabled={isDeleting}>
              {t('editCharacter.deleteNo')}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-danger btn-sm" onClick={() => setIsConfirming(true)}>
          {t('editCharacter.deleteTrigger')}
        </button>
      )}
    </div>
  );
}

/**
 * Edit page of a saved character (/characters/:id/edit): name, alignment, appearance,
 * current hit points, plus character deletion.
 *
 * @returns {JSX.Element} The edit page.
 */
export default function EditCharacterPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, tr } = useLanguage();
  const [character, setCharacter] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saveError, setSaveError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getCharacter(id)
      .then((response) => {
        if (cancelled) return;
        setCharacter(response.data);
        setForm(formFromCharacter(response.data));
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(error instanceof ApiError && error.status === 404 ? 'not-found' : error);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loadError) {
    const message =
      loadError === 'not-found'
        ? t('characterSheet.notFound')
        : loadError instanceof ApiError
          ? loadError.message
          : t('characterSheet.loadError');

    return (
      <div className="page-head">
        <div>
          <h1>{t('characterSheet.title')}</h1>
          <p className="field-error" role="alert">
            {message}
          </p>
        </div>
        <Link to="/dashboard" className="btn btn-ghost">
          &larr; {t('characterSheet.backToDashboard')}
        </Link>
      </div>
    );
  }

  if (!character || !form) {
    return (
      <div className="page-head">
        <div>
          <h1>{t('characterSheet.title')}</h1>
          <p>{t('characterSheet.loading')}</p>
        </div>
      </div>
    );
  }

  const maxHitPoints = character.hit_points.max;
  const parsedHitPoints = parseCurrentHitPoints(form.currentHitPoints, maxHitPoints);
  const isNameMissing = form.name.trim() === '';
  const isHitPointsInvalid = parsedHitPoints === null;

  /**
   * Stores a changed form field.
   *
   * @param {string} field - Field name.
   * @param {*} value - New value.
   * @returns {void}
   */
  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  /**
   * Saves the changes if the form is valid (name filled, valid hit points), then returns to the sheet.
   *
   * @param {Event} event - Form submit event.
   * @returns {Promise<void>}
   */
  async function handleSubmit(event) {
    event.preventDefault();
    if (isNameMissing || isHitPointsInvalid) return;

    setSaveError(null);
    setFieldErrors({});
    setIsSaving(true);
    try {
      await updateCharacter(character.id, {
        name: form.name.trim(),
        // Cleared optional fields are stored as null, not empty strings.
        alignment: form.alignment || null,
        appearance: form.appearance.trim() || null,
        personality_traits: form.personality_traits.trim() || null,
        ideals: form.ideals.trim() || null,
        bonds: form.bonds.trim() || null,
        flaws: form.flaws.trim() || null,
        current_hp: parsedHitPoints,
      });
      navigate(`/characters/${character.id}`);
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.errors ?? {});
        setSaveError(error.message);
      } else {
        setSaveError(t('editCharacter.saveError'));
      }
      setIsSaving(false);
    }
  }

  return (
    <div className="edit-character-page">
      <div className="page-head">
        <div>
          <h1>{t('editCharacter.title', { name: character.name })}</h1>
          <p>{t('editCharacter.subtitle')}</p>
        </div>
        <div className="page-head-actions">
          <Link to={`/characters/${character.id}`} className="btn btn-ghost">
            &larr; {t('editCharacter.backToSheet')}
          </Link>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} noValidate>
        {saveError && (
          <div className="auth-error" role="alert">
            {saveError}
          </div>
        )}

        <div className="block-title">{t('editCharacter.identityTitle')}</div>
        <p className="card-note">
          {t('editCharacter.lockedNote', {
            race: tr('races', character.race?.name ?? ''),
            className: tr('classes', character.class?.name ?? ''),
          })}
        </p>

        <div className="field">
          <label htmlFor="edit-name">{t('wizard.details.nameLabel')}</label>
          <input
            id="edit-name"
            className="field-input"
            type="text"
            maxLength={255}
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            aria-invalid={isNameMissing}
            required
          />
          {isNameMissing && <span className="field-error">{t('editCharacter.nameRequired')}</span>}
          {fieldErrors.name && <span className="field-error">{fieldErrors.name[0]}</span>}
        </div>

        <div className="field">
          <div className="field-label-row">
            <label htmlFor="edit-alignment">{t('wizard.details.alignmentLabel')}</label>
            <InfoTip concept="alignment" />
          </div>
          <select id="edit-alignment" className="field-input" value={form.alignment} onChange={(event) => update('alignment', event.target.value)}>
            <option value="">{t('wizard.details.alignmentPlaceholder')}</option>
            {ALIGNMENTS.map((alignment) => (
              <option value={alignment.value} key={alignment.key}>
                {t(`wizard.details.alignments.${alignment.key}`)}
              </option>
            ))}
          </select>
        </div>

        {TEXT_FIELDS.map((field) => (
          <div className="field" key={field.name}>
            <label htmlFor={`edit-${field.name}`}>{t(field.labelKey)}</label>
            <textarea
              id={`edit-${field.name}`}
              className="field-input"
              rows={field.rows}
              value={form[field.name]}
              onChange={(event) => update(field.name, event.target.value)}
            />
            {fieldErrors[field.name] && <span className="field-error">{fieldErrors[field.name][0]}</span>}
          </div>
        ))}

        <div className="block-title">{t('editCharacter.hitPointsTitle')}</div>
        <div className="field">
          <label htmlFor="edit-current-hp">{t('editCharacter.currentHitPoints')}</label>
          <input
            id="edit-current-hp"
            name="current_hp"
            type="number"
            inputMode="numeric"
            min={0}
            max={maxHitPoints}
            step={1}
            className="field-input"
            value={form.currentHitPoints}
            onChange={(event) => update('currentHitPoints', event.target.value)}
            aria-invalid={isHitPointsInvalid}
            aria-describedby="edit-current-hp-hint"
            required
          />
          {isHitPointsInvalid && <span className="field-error">{t('editCharacter.outOfRange', { max: maxHitPoints })}</span>}
          {fieldErrors.current_hp && <span className="field-error">{fieldErrors.current_hp[0]}</span>}
          <p id="edit-current-hp-hint" className="wizard-step-hint">
            <strong>{t('editCharacter.maxHitPoints', { max: maxHitPoints })}</strong> — {t('editCharacter.maxHitPointsHint')}
          </p>
        </div>

        <button type="submit" className="btn btn-primary" disabled={isNameMissing || isHitPointsInvalid || isSaving}>
          {isSaving ? t('editCharacter.saving') : t('editCharacter.save')}
        </button>
      </form>

      <DeleteCharacterCard character={character} />
    </div>
  );
}
