// A spell's hover (name, "Cantrip · School" or "Level N · School", and its
// description), shared by the character sheet's spell lists and the
// creation wizard's spell pickers so both show the same information.
import { useLanguage } from '../../context/LanguageContext';
import DndTooltip from './DndTooltip';

/**
 * Wraps `children` with the spell's hover/focus tooltip.
 * @param {object} props
 * @param {{ name: string, level?: number, school?: string, description?: string }} props.spell
 * @param {string} [props.className] - extra class on the tooltip anchor.
 * @param {React.ReactNode} [props.children] - defaults to the translated spell name.
 * @returns {React.ReactElement}
 */
export default function SpellTooltip({ spell, className = '', children }) {
  const { t, tr } = useLanguage();
  const name = tr('spells', spell.name);
  const school = tr('spellSchools', (spell.school ?? '').toLowerCase());
  const meta = spell.level === 0
    ? t('characterSheet.spellMetaCantrip', { school })
    : t('characterSheet.spellMetaLevel', { level: spell.level, school });
  // spellDescriptions is keyed by name: tr() returning the name itself
  // means no translation exists, so the seeded English text is shown.
  const translatedDescription = tr('spellDescriptions', spell.name);
  const description = translatedDescription === spell.name ? (spell.description ?? '') : translatedDescription;

  return (
    <DndTooltip concept="spell" label={name} description={description} extra={meta} className={className}>
      {children ?? <span>{name}</span>}
    </DndTooltip>
  );
}
