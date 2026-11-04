// The spell choices a level-up asks a caster for (see "Spellcasting
// progression" in SheetHappens-Backend/docs/API.md): a wizard's new
// spellbook spells and, at level 4, a new cantrip. The level-up preview says
// how many of each are due and the highest castable spell level; this only
// lists the class's spells the character doesn't know yet within that
// limit. The backend validates the picks again.
import { useLanguage } from '../../context/LanguageContext';
import InfoTip from './InfoTip';

/**
 * One toggle per spell, styled like the creation wizard's check lists.
 * @param {{ spells: Array<{id: number, name: string}>, selectedIds: number[], disabledMore: boolean, onToggle: (id: number) => void }} props
 */
function SpellCheckList({ spells, selectedIds, disabledMore, onToggle }) {
  const { tr } = useLanguage();
  return (
    <div className="skill-check-list">
      {spells.map((spell) => {
        const checked = selectedIds.includes(spell.id);
        const disabled = !checked && disabledMore;
        return (
          <button
            type="button"
            key={spell.id}
            className={`skill-check ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}`}
            onClick={() => !disabled && onToggle(spell.id)}
            disabled={disabled}
            aria-pressed={checked}
          >
            <span className="box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </span>
            <span className="name">{tr('spells', spell.name)}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * @param {object} props
 * @param {number} props.classId - the character's class.
 * @param {{ new_spellbook_spells: number, new_cantrips: number, max_spell_level: number|null }} props.preview
 * @param {number[]} props.knownSpellIds - cantrips and spellbook spells the character already has.
 * @param {Array<{id: number, name: string, level: number, classes?: Array<{id: number}>}>} props.spells - GET /references/spells.
 * @param {{ spellbookSpellIds: number[], cantripId: number|null }} props.value
 * @param {(next: { spellbookSpellIds: number[], cantripId: number|null }) => void} props.onChange
 */
export default function LevelUpSpellChoices({ classId, preview, knownSpellIds, spells, value, onChange }) {
  const { t } = useLanguage();
  const available = spells.filter(
    (spell) => (spell.classes ?? []).some((klass) => klass.id === classId) && !knownSpellIds.includes(spell.id),
  );
  const spellbookCount = preview.new_spellbook_spells ?? 0;
  const cantripCount = preview.new_cantrips ?? 0;
  const maxLevel = preview.max_spell_level ?? 0;

  /**
   * Adds or removes a spell from the new spellbook spells, up to the number this level grants.
   *
   * @param {number} spellId - Spell to toggle.
   * @returns {void}
   */
  function toggleSpellbookSpell(spellId) {
    const current = value.spellbookSpellIds;
    if (current.includes(spellId)) {
      onChange({ ...value, spellbookSpellIds: current.filter((id) => id !== spellId) });
    } else if (current.length < spellbookCount) {
      onChange({ ...value, spellbookSpellIds: [...current, spellId] });
    }
  }

  const levels = Array.from({ length: maxLevel }, (_, index) => index + 1);
  const spellbookFull = value.spellbookSpellIds.length >= spellbookCount;

  return (
    <>
      {spellbookCount > 0 && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('characterSheet.levelUpSpellbookTitle')}
            <InfoTip concept="spellbook" />
          </h4>
          <p className="wizard-step-hint">
            {t('characterSheet.levelUpSpellbookHint', { count: spellbookCount, max: maxLevel })}{' '}
            {spellbookFull
              ? t('wizard.choice.allChosen')
              : t('wizard.choice.remaining', { remaining: spellbookCount - value.spellbookSpellIds.length })}
          </p>
          {levels.map((level) => (
            <div className="spell-level-group" key={level}>
              <div className="weapon-category-label">{t('characterSheet.spellLevel', { level })}</div>
              {available.some((spell) => spell.level === level) ? (
                <SpellCheckList
                  spells={available.filter((spell) => spell.level === level)}
                  selectedIds={value.spellbookSpellIds}
                  disabledMore={spellbookFull}
                  onToggle={toggleSpellbookSpell}
                />
              ) : (
                // Nothing left to learn at this level (or the spell list
                // wasn't seeded up to it) — say so instead of showing nothing.
                <p className="wizard-hint">{t('characterSheet.levelUpNoSpellsOfLevel', { level })}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {cantripCount > 0 && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('characterSheet.levelUpCantripTitle')}
            <InfoTip concept="cantrip" />
          </h4>
          <p className="wizard-step-hint">{t('characterSheet.levelUpCantripHint')}</p>
          {!available.some((spell) => spell.level === 0) && <p className="wizard-hint">{t('characterSheet.levelUpNoCantrips')}</p>}
          <SpellCheckList
            spells={available.filter((spell) => spell.level === 0)}
            selectedIds={value.cantripId === null ? [] : [value.cantripId]}
            disabledMore={false}
            onToggle={(spellId) => onChange({ ...value, cantripId: value.cantripId === spellId ? null : spellId })}
          />
        </div>
      )}
    </>
  );
}
