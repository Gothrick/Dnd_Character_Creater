import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCharacter, getLevelPreview, levelUpCharacter } from '../api/characters';
import { ApiError } from '../api/client';
import { getSpells } from '../api/references';
import { useLanguage } from '../context/LanguageContext';
import CharacterSheetView from '../components/character/CharacterSheetView';
import DndTooltip from '../components/character/DndTooltip';
import LevelUpSpellChoices from '../components/character/LevelUpSpellChoices';

/**
 * Level-up dialog. Loads what the next level brings (GET level preview), asks for the choices it
 * requires (subclass, +2 ability score improvement, spells), then levels the character up.
 *
 * @param {object} props
 * @param {object} props.character - The character to level up.
 * @param {function(): void} props.onClose - Closes the dialog.
 * @param {function(object): void} props.onSuccess - Called with the API response after the level-up.
 * @returns {JSX.Element} The level-up dialog.
 */
function LevelUpModal({ character, onClose, onSuccess }) {
  const { tr, t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);
  const [selectedSubclassId, setSelectedSubclassId] = useState(null);
  const [asiIncreases, setAsiIncreases] = useState({}); // { [abilityId]: amount }
  const [spells, setSpells] = useState([]);
  const [spellChoices, setSpellChoices] = useState({ spellbookSpellIds: [], cantripId: null });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getLevelPreview(character.id)
        .then(async (res) => {
          // The spell list is only needed when this level asks for spells.
          const needsSpells = (res.new_spellbook_spells ?? 0) > 0 || (res.new_cantrips ?? 0) > 0;
          const spellList = needsSpells ? await getSpells() : [];
          if (!active) return;
          setPreview(res);
          setSpells(spellList);
          setLoading(false);
        })
        .catch((err) => {
          if (!active) return;
          setError(err instanceof ApiError ? err.message : t('characterSheet.loadError'));
          setLoading(false);
        });

    return () => {
      active = false;
    };
  }, [character.id]);

  const totalAsiAssigned = Object.values(asiIncreases).reduce((sum, val) => sum + val, 0);

  /**
   * Adds or removes an ability score improvement point, never below 0 and at most 2 points in total.
   *
   * @param {number} abilityId - Ability to change.
   * @param {number} delta - +1 or -1.
   * @returns {void}
   */
  const handleAsiChange = (abilityId, delta) => {
    const current = asiIncreases[abilityId] || 0;
    const next = Math.max(0, current + delta);
    const diff = next - current;

    if (diff > 0 && totalAsiAssigned + diff > 2) return;

    const updated = { ...asiIncreases };
    if (next === 0) {
      delete updated[abilityId];
    } else {
      updated[abilityId] = next;
    }
    setAsiIncreases(updated);
  };

  /**
   * Checks that every required choice is made, then sends the level-up request.
   *
   * @param {Event} e - Form submit event.
   * @returns {Promise<void>}
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const payload = {};

    if (preview?.requires_subclass_choice) {
      if (!selectedSubclassId) {
        setError(t('characterSheet.levelUpSubclassMissing'));
        return;
      }
      payload.subclass_id = selectedSubclassId;
    }

    if (preview?.requires_ability_score_improvement) {
      if (totalAsiAssigned !== 2) {
        setError(t('characterSheet.levelUpAsiMissing'));
        return;
      }
      payload.ability_increases = Object.entries(asiIncreases).map(([ability_id, amount]) => ({
        ability_id: Number(ability_id),
        amount,
      }));
    }

    const spellbookCount = preview?.new_spellbook_spells ?? 0;
    if (spellbookCount > 0) {
      if (spellChoices.spellbookSpellIds.length !== spellbookCount) {
        setError(t('characterSheet.levelUpSpellbookMissing', { count: spellbookCount }));
        return;
      }
      payload.spellbook_spells = spellChoices.spellbookSpellIds;
    }

    if ((preview?.new_cantrips ?? 0) > 0) {
      if (spellChoices.cantripId === null) {
        setError(t('characterSheet.levelUpCantripMissing'));
        return;
      }
      payload.cantrip_id = spellChoices.cantripId;
    }

    setSubmitting(true);
    try {
      const response = await levelUpCharacter(character.id, payload);
      onSuccess(response.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('characterSheet.loadError'));
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
        <div className="modal-backdrop">
          <div className="card modal-content">
            <p>{t('characterSheet.loading')}</p>
          </div>
        </div>
    );
  }

  const eligibleSubclasses = preview?.eligible_subclasses || [];
  const unlockedFeatures = preview?.unlocked_features || [];
  const abilities = character.abilities || [];

  return (
      <div className="modal-backdrop">
        <div className="card modal-content" style={{ maxWidth: '600px', width: '100%', margin: '2rem auto' }}>
          <h3 className="wizard-step-title">
            {t('characterSheet.levelUpModalTitle', { level: preview?.target_level })}
          </h3>

          {unlockedFeatures.length > 0 && (
              <div className="card" style={{ marginBottom: '1rem', padding: '0.75rem' }}>
                <div className="block-title">
                  {t('characterSheet.levelUpFeaturesUnlocked', { level: preview?.target_level })}
                </div>
                <ul style={{ paddingLeft: '1.25rem', margin: '0.5rem 0' }}>
                  {unlockedFeatures.map((feature) => (
                      <li key={feature.id}>
                        <strong>{feature.name}</strong>: {feature.description}
                      </li>
                  ))}
                </ul>
              </div>
          )}

          {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
          )}

          <form onSubmit={handleSubmit}>
            {preview?.requires_subclass_choice && (
                <div className="wizard-substep">
                  <h4 className="wizard-substep-title">
                    {t('wizard.class.chooseSpecialty', { className: tr('classes', character.class?.name || '') })}
                  </h4>
                  <p className="wizard-step-hint">{t('characterSheet.levelUpSubclassHint')}</p>
                  <div className="option-grid">
                    {eligibleSubclasses.map((subclass) => {
                      const selected = subclass.id === selectedSubclassId;
                      return (
                          <DndTooltip key={subclass.id} concept="subclass" label={tr('subclasses', subclass.name)}>
                            <button
                                type="button"
                                className={`option-card ${selected ? 'selected' : ''}`}
                                onClick={() => setSelectedSubclassId(subclass.id)}
                                aria-pressed={selected}
                            >
                              <div className="option-card-body">
                                <div className="option-name">{tr('subclasses', subclass.name)}</div>
                              </div>
                            </button>
                          </DndTooltip>
                      );
                    })}
                  </div>
                </div>
            )}

            {preview && ((preview.new_spellbook_spells ?? 0) > 0 || (preview.new_cantrips ?? 0) > 0) && (
                <LevelUpSpellChoices
                    classId={character.class.id}
                    preview={preview}
                    knownSpellIds={[
                      ...(character.spellcasting?.cantrips_known ?? []),
                      ...(character.spellcasting?.spellbook ?? []),
                    ].map((spell) => spell.id)}
                    spells={spells}
                    value={spellChoices}
                    onChange={setSpellChoices}
                />
            )}

            {preview?.requires_ability_score_improvement && (
                <div className="wizard-substep">
                  <h4 className="wizard-substep-title">{t('characterSheet.levelUpAsiTitle')}</h4>
                  <p className="wizard-step-hint">
                    {t('characterSheet.levelUpAsiHint', { remaining: 2 - totalAsiAssigned })}
                  </p>

                  <div className="ability-list">
                    {abilities.map((ability) => {
                      const currentScore = ability.pivot?.base_score ?? 10;
                      const assigned = asiIncreases[ability.id] || 0;
                      return (
                          <div
                              className="ability-row"
                              key={ability.id}
                              style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}
                          >
                      <span style={{ flex: 1 }}>
                        {t('characterSheet.levelUpAbilityCurrent', { ability: tr('abilities', ability.name), score: currentScore })}
                      </span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  disabled={assigned === 0}
                                  onClick={() => handleAsiChange(ability.id, -1)}
                              >
                                -
                              </button>
                              <span>+{assigned}</span>
                              <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  disabled={totalAsiAssigned >= 2 || currentScore + assigned >= 20}
                                  onClick={() => handleAsiChange(ability.id, 1)}
                              >
                                +
                              </button>
                            </div>
                          </div>
                      );
                    })}
                  </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
              <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
                {t('characterSheet.levelUpCancel')}
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? t('characterSheet.levelUpSubmitting') : t('characterSheet.levelUpConfirm')}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
}

/**
 * Page of a saved character (/characters/:id): its sheet, with links to edit it and level it up.
 * Shows a "not found" message for a missing character or one owned by another user.
 *
 * @returns {JSX.Element} The character sheet page.
 */
export default function CharacterSheetPage() {
  const { id } = useParams();
  const { t } = useLanguage();
  const [character, setCharacter] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setCharacter(null);
    setLoadError(null);

    getCharacter(id)
        .then((response) => {
          if (cancelled) return;
          setCharacter(response.data);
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
    const loadErrorMessage =
        loadError === 'not-found' ? t('characterSheet.notFound') : loadError instanceof ApiError ? loadError.message : t('characterSheet.loadError');

    return (
        <div className="page-head">
          <div>
            <h1>{t('characterSheet.title')}</h1>
            <p className="field-error" role="alert">
              {loadErrorMessage}
            </p>
          </div>
          <Link to="/dashboard" className="btn btn-ghost">
            &larr; {t('characterSheet.backToDashboard')}
          </Link>
        </div>
    );
  }

  if (!character) {
    return (
        <div className="page-head">
          <div>
            <h1>{t('characterSheet.title')}</h1>
            <p>{t('characterSheet.loading')}</p>
          </div>
        </div>
    );
  }

  return (
      <div className="character-sheet-page">
        <div className="page-head">
          <div>
            <h1>{character.name}</h1>
            <p>
              {character.race && `${character.race.name} `}
              {character.class && character.class.name}
              {character.subclass ? ` — ${character.subclass.name}` : ''} &middot; {t('characterSheet.level', { level: character.level })}
            </p>
          </div>
          <div className="page-head-actions">
            <Link to="/dashboard" className="btn btn-ghost">
              &larr; {t('characterSheet.backToDashboard')}
            </Link>
            <Link to={`/characters/${character.id}/edit`} className="btn btn-ghost btn-sm">
              {t('characterSheet.edit')}
            </Link>
            <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={character.level >= 5}
                title={t('characterSheet.levelUpTitle')}
                onClick={() => setShowLevelUpModal(true)}
            >
              {t('characterSheet.levelUp')}
            </button>
          </div>
        </div>

        {showLevelUpModal && (
            <LevelUpModal
                character={character}
                onClose={() => setShowLevelUpModal(false)}
                onSuccess={(updatedChar) => {
                  setCharacter(updatedChar);
                  setShowLevelUpModal(false);
                }}
            />
        )}

        <div className="sample-sheet-glow">
          <CharacterSheetView character={character} />
        </div>
      </div>
  );
}