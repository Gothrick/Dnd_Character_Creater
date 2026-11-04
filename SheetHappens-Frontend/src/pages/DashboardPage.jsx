// Dashboard shell — adapted from #page-dashboard in the mock-up, now wired
// to the real API (GET /characters) instead of only rendering the empty
// state. See docs/CHARTE.md for the "up to five saved characters per
// account" limit the slot counter and "New character" gating below enforce
// client-side (the API itself doesn't reject a 6th character).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCharacters } from '../api/characters';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { raceImageOf } from '../data/raceImages';
import { initialsOf, portraitGradient } from '../lib/characterRules';

const MAX_CHARACTER_SLOTS = 5;

/**
 * Dashboard (/dashboard): the user's saved characters, with a counter of the five available slots.
 * The "New character" button is hidden once all slots are used.
 *
 * @returns {JSX.Element} The dashboard page.
 */
export default function DashboardPage() {
  const { user } = useAuth();
  const { t, tr } = useLanguage();
  const [characters, setCharacters] = useState(null);
  // The raw caught error, translated at render time (not inside the effect
  // below) so a later language change doesn't need this effect in its
  // dependencies and re-trigger a fetch that already succeeded or failed.
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getCharacters({ per_page: MAX_CHARACTER_SLOTS })
      .then((response) => {
        if (!cancelled) setCharacters(response.data);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(error instanceof ApiError ? error : new Error('generic'));
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const slotsUsed = characters?.length ?? 0;
  const atCapacity = slotsUsed >= MAX_CHARACTER_SLOTS;

  return (
    <div className="dashboard-page">
      <div className="page-head">
        <div>
          <h1>{t('dashboard.title')}</h1>
          <p>
            {user?.name ? t('dashboard.welcomeNamed', { name: user.name }) : t('dashboard.welcomeGeneric')} {t('dashboard.subtitle')}
          </p>
        </div>
        <div className="page-head-actions">
          <span className="slots-tag">{t('dashboard.slotsUsed', { used: slotsUsed, max: MAX_CHARACTER_SLOTS })}</span>
          {atCapacity ? (
            <button type="button" className="btn btn-primary" disabled title={t('dashboard.slotsFullTitle')}>
              {t('dashboard.newCharacter')}
            </button>
          ) : (
            <Link to="/create" className="btn btn-primary">
              {t('dashboard.newCharacter')}
            </Link>
          )}
        </div>
      </div>

      {loadError && (
        <p className="field-error" role="alert">
          {loadError instanceof ApiError ? loadError.message : t('dashboard.loadError')}
        </p>
      )}

      {characters === null && !loadError && <p>{t('dashboard.loading')}</p>}

      {characters !== null && (
        <div className="char-grid">
          {characters.map((character, index) => (
            <Link to={`/characters/${character.id}`} className="char-card" key={character.id}>
              {/* Same look as the sample-characters cards (see preview.css), reused
                  here without the carousel positioning. */}
              <img className="preview-card-art-bg" src={raceImageOf(character.race.name.toLowerCase())} alt="" aria-hidden="true" />
              <div className="preview-card-scrim" />
              <div className="preview-card-body">
                <div className="preview-card-portrait" style={{ background: portraitGradient(index) }}>
                  {initialsOf(character.name)}
                </div>
                <div className="preview-card-name">{character.name}</div>
                <div className="preview-card-meta">
                  {tr('races', character.race.name)} {tr('classes', character.class.name)}
                </div>
                <div className="preview-card-pills">
                  <span className="pill pill-gold">{t('dashboard.level', { level: character.level })}</span>
                  <span className="pill">{t('dashboard.armorClass', { ac: character.armor_class.value })}</span>
                </div>
              </div>
            </Link>
          ))}

          {!atCapacity && (
            <Link to="/create" className="char-card empty">
              <span>{slotsUsed === 0 ? t('dashboard.emptyState') : t('dashboard.createAnother')}</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
