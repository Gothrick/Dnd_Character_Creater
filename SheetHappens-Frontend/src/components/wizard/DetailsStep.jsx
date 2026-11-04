// Name, alignment and appearance — the free-text/enum identity fields the
// PHB has the player fill in alongside race/class/background. Deliberately
// no portrait/image field: this project's AGENTS.md scopes out character
// portraits/artwork entirely, so this step doesn't grow one even though
// "portrait" shows up elsewhere in the codebase (ReviewStep's initials
// avatar, sample data) for other, already-scoped-in purposes.
import { useLanguage } from '../../context/LanguageContext';
import InfoTip from '../character/InfoTip';
import { ALIGNMENTS } from '../../lib/alignments';

/**
 * Empty value of the details step (name, alignment, appearance).
 *
 * @type {{name: string, alignment: string, appearance: string}}
 */
export const DETAILS_STEP_DEFAULT_VALUE = {
  name: '',
  alignment: '',
  appearance: '',
};

/**
 * Wizard step for the character's name, alignment and appearance.
 *
 * @param {object} props
 * @param {{name: string, alignment: string, appearance: string}} props.value - Current details.
 * @param {function(object): void} props.onChange - Called with the updated details.
 * @returns {JSX.Element} The details step.
 */
export default function DetailsStep({ value, onChange }) {
  const { t } = useLanguage();

  /**
   * Merges changed fields into the details and reports them to the parent.
   *
   * @param {object} patch - The fields that changed.
   * @returns {void}
   */
  function update(patch) {
    onChange({ ...value, ...patch });
  }

  return (
    <section className="wizard-step">
      <h3 className="wizard-step-title">{t('wizard.details.title')}</h3>
      <p className="wizard-step-hint">{t('wizard.details.hint')}</p>

      <div className="field">
        <label htmlFor="details-name">{t('wizard.details.nameLabel')}</label>
        <input
          id="details-name"
          className="field-input"
          type="text"
          required
          placeholder={t('wizard.details.namePlaceholder')}
          value={value.name}
          onChange={(event) => update({ name: event.target.value })}
        />
      </div>

      <div className="field">
        {/* The tip sits beside the label, not inside it, so the select's
            accessible name stays just "Alignment". */}
        <div className="field-label-row">
          <label htmlFor="details-alignment">{t('wizard.details.alignmentLabel')}</label>
          <InfoTip concept="alignment" />
        </div>
        <select
          id="details-alignment"
          className="field-input"
          value={value.alignment}
          onChange={(event) => update({ alignment: event.target.value })}
        >
          <option value="">{t('wizard.details.alignmentPlaceholder')}</option>
          {ALIGNMENTS.map((alignment) => (
            <option value={alignment.value} key={alignment.key}>
              {t(`wizard.details.alignments.${alignment.key}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="details-appearance">{t('wizard.details.appearanceLabel')}</label>
        <textarea
          id="details-appearance"
          className="field-input"
          rows={4}
          placeholder={t('wizard.details.appearancePlaceholder')}
          value={value.appearance}
          onChange={(event) => update({ appearance: event.target.value })}
        />
      </div>
    </section>
  );
}
