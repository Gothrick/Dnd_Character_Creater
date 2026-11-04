// Step 2: class choice — ported from #class-grid / .option-card in the
// mock-up. A class whose subclass_level is 1 (only Cleric, of the classes
// CharacterClassSeeder currently seeds) must have its subclass picked
// during creation itself, since the character is always created at level 1
// and LevelUpCharacterRequest only ever asks for a subclass on the way
// *past* subclass_level — level 1 never goes through level-up.
import { useLanguage } from '../../context/LanguageContext';
import InfoTip from '../character/InfoTip';
import { abilityAbbreviation, sigilFor } from '../../lib/characterRules';
import DndTooltip from '../character/DndTooltip';
import { featureSections } from '../../lib/featureSections';

/**
 * Wizard step 2: class choice, plus the subclass when the class gets it at level 1 (Cleric).
 *
 * @param {object} props
 * @param {object[]} props.classes - Classes from the reference data.
 * @param {number|null} props.selectedClassId - Id of the selected class.
 * @param {number|null} props.selectedSubclassId - Id of the selected subclass.
 * @param {function(number): void} props.onSelectClass - Called with the chosen class id.
 * @param {function(number): void} props.onSelectSubclass - Called with the chosen subclass id.
 * @returns {JSX.Element} The class step.
 */
export default function ClassStep({ classes, selectedClassId, selectedSubclassId, onSelectClass, onSelectSubclass }) {
  const { language, t, tr } = useLanguage();
  const selectedClass = classes.find((klass) => klass.id === selectedClassId) ?? null;
  const needsSubclassNow = selectedClass !== null && selectedClass.subclass_level === 1;
  // Only Life Domain is offered to Clerics at creation — a data flag, not a
  // hardcoded "Life Domain" name check (other Cleric domains, and other
  // classes' level 2/3 subclasses, exist in reference data for later).
  const availableSubclasses = (selectedClass?.subclasses ?? []).filter((subclass) => subclass.available_at_creation);

  return (
    <section className="wizard-step">
      <h3 className="wizard-step-title">
        {t('wizard.class.title')}
        <InfoTip concept="class" />
      </h3>
      <p className="wizard-step-hint">{t('wizard.class.hint')}</p>
      <div className="option-grid">
        {classes.map((klass) => {
          const selected = klass.id === selectedClassId;
          return (
            <DndTooltip
              concept="class"
              key={klass.id}
              extra={{
                en: `At level 1, the ${klass.hit_die} hit die sets your starting hit points to ${klass.hit_die} + your Constitution modifier. The listed saving throws add your proficiency bonus to those rolls.`,
                fr: `Au niveau 1, le dé de vie ${klass.hit_die} fixe vos points de vie initiaux à ${klass.hit_die} + votre modificateur de Constitution. Les sauvegardes indiquées ajoutent votre bonus de maîtrise à ces jets.`,
              }}
              sectionsTitle={t('characterSheet.classFeatures')}
              sections={featureSections(klass.features.filter((feature) => feature.pivot.level_required === 1), tr)}
            >
              <button type="button" className={`option-card ${selected ? 'selected' : ''}`} onClick={() => onSelectClass(klass.id)} aria-pressed={selected}>
              <div className="option-card-body">
                <div className="option-top">
                  <div className="sigil">{sigilFor(klass.name)}</div>
                  <div>
                    <div className="option-name">{tr('classes', klass.name)}</div>
                    <div className="option-sub">{t('wizard.class.hitDie', { hitDie: klass.hit_die })}</div>
                  </div>
                </div>
                <p className="option-desc">
                  {t('wizard.class.saves', {
                    saves: klass.saving_throws.map((ability) => abilityAbbreviation(ability.name, language)).join('/'),
                  })}
                </p>
                <div className="option-tags">
                  {klass.features
                    .filter((feature) => feature.pivot.level_required === 1)
                    .map((feature) => (
                      <span className="pill" key={feature.id}>{tr('features', feature.name)}</span>
                    ))}
                </div>
              </div>
              </button>
            </DndTooltip>
          );
        })}
      </div>

      {needsSubclassNow && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.class.chooseSpecialty', { className: tr('classes', selectedClass.name) })}
            <InfoTip concept="subclass" />
          </h4>
          <p className="wizard-step-hint">
            {t('wizard.class.specialtyHint', { className: tr('classes', selectedClass.name) })}
          </p>
          <div className="option-grid">
            {availableSubclasses.map((subclass) => {
              const selected = subclass.id === selectedSubclassId;
              return (
                <DndTooltip concept="subclass" key={subclass.id} label={tr('subclasses', subclass.name)} extra={{
                  en: 'This choice adds the listed feature to your statistics and available actions.',
                  fr: 'Ce choix ajoute l’aptitude indiquée à vos statistiques et à vos actions disponibles.',
                }}>
                  <button type="button" className={`option-card ${selected ? 'selected' : ''}`} onClick={() => onSelectSubclass(subclass.id)} aria-pressed={selected}>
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
    </section>
  );
}
