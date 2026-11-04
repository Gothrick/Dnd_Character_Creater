// Shared sheet rendering, driven by a plain data object shaped like
// CharacterResource's JSON (see SheetHappens-Backend/app/Http/Resources/
// CharacterResource.php): header, ability rings, AC/initiative/passive
// perception, hit points (read-only here — only the edit page changes the
// current value), saving throws, skills (with source label + expertise
// marker), Proficiencies & Languages, carried Weapons (non-proficient ones
// flagged in red), Spellcasting (Cleric/Wizard only), Class Features, Racial Traits
// (including a Dragonborn's computed breath weapon save DC) and Background.
// Hovering a class feature or racial trait highlights the stats it
// changes (its affected_stats) across the sheet.
// Used by both CharacterSheetPage (the real, saved character) and the
// creation wizard's live preview (built from an in-progress draft — see
// buildDraftPreview in CreateCharacterPage.jsx).
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { raceImageOf } from '../../data/raceImages';
import { abilityAbbreviation, formatModifier, initialsOf } from '../../lib/characterRules';
import DndTooltip from './DndTooltip';
import InfoTip from './InfoTip';
import SpellTooltip from './SpellTooltip';
import { isStatHighlighted, statLabel } from '../../lib/statHighlights';
import { formatHitDice } from '../../lib/characterHealthCalc';

const SOURCE_LABEL_KEYS = {
  race: 'characterSheet.sourceRace',
  class: 'characterSheet.sourceClass',
  background: 'characterSheet.sourceBackground',
};

const SOURCE_HINT_KEYS = {
  race: 'characterSheet.proficiencyFromRace',
  class: 'characterSheet.proficiencyFromClass',
  background: 'characterSheet.proficiencyFromBackground',
};

/**
 * Current/max hit points block between the ability rings and the AC /
 * initiative / passive perception row, with a full-width bar that turns red when the character is at a quarter of its
 * maximum or less.
 * @param {{ current: number, max: number, highlightClass?: string }} props
 *   `highlightClass` is " stat-highlight" while a hovered feature affects
 *   hit points (e.g. Dwarven Toughness).
 */
function HitPoints({ current, max, highlightClass = '' }) {
  const { t } = useLanguage();
  const percent = max > 0 ? Math.round((current / max) * 100) : 0;

  return (
    <div className="hp-block">
      <DndTooltip concept="hitPoints">
        <span className="hp-label">{t('characterSheet.hitPoints')}</span>
      </DndTooltip>
      <div
        className={`hp-bar ${percent <= 25 ? 'low' : ''}${highlightClass}`}
        role="meter"
        aria-label={t('characterSheet.hitPoints')}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={current}
      >
        <span className="hp-fill" style={{ width: `${percent}%` }} />
        <span className="hp-value">{t('characterSheet.hitPointsValue', { current, max })}</span>
      </div>
    </div>
  );
}

/**
 * Full character sheet, built from a character as returned by the API (or the wizard's draft preview).
 * Hovering a feature highlights the stats it changes.
 *
 * @param {object} props
 * @param {object} props.character - The character, in the CharacterResource shape.
 * @returns {JSX.Element} The character sheet.
 */
export default function CharacterSheetView({ character }) {
  // Rendered inside the frame (not as a sibling behind the sheet) so the
  // frame's own background can't paint over it.
  const raceArt = character.race ? raceImageOf(character.race.name.toLowerCase()) : null;
  const { language, t, tr } = useLanguage();
  // The feature whose tooltip is open, and the stats it changes (its
  // backend-provided affected_stats) — those stats glow on the sheet.
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const highlightedStats = hoveredFeature?.stats ?? [];

  // " stat-highlight" when any of the element's stat keys is affected by
  // the hovered feature, for appending to its className.
  /**
   * CSS class to add to an element when one of its stats is changed by the hovered feature.
   *
   * @param {...string} statKeys - Stat keys shown by the element (falsy values are ignored).
   * @returns {string} " stat-highlight" or an empty string.
   */
  function highlight(...statKeys) {
    return isStatHighlighted(statKeys.filter(Boolean), highlightedStats) ? ' stat-highlight' : '';
  }

  // A class feature or racial trait, with its tooltip listing (and, while
  // open, highlighting) the stats it changes.
  /**
   * Renders a class feature or racial trait. If it changes stats, it gets a tooltip that lists
   * them and highlights them on the sheet while open.
   *
   * @param {object} feature - The feature (name, description, affected_stats).
   * @param {string} key - React key, also used to track which feature is hovered.
   * @returns {JSX.Element} The feature.
   */
  function renderFeature(feature, key) {
    const stats = feature.affected_stats ?? [];
    const item = (
      <div className={`feature-item${hoveredFeature?.key === key && stats.length > 0 ? ' feature-active' : ''}`}>
        <div className="fname">{tr('features', feature.name)}</div>
        <div className="fdesc">{featureDescription(feature)}</div>
      </div>
    );
    // The description is already printed; the hover only adds what isn't
    // visible — the stats it changes — so a feature with none gets no hover.
    if (stats.length === 0) return <div key={key}>{item}</div>;
    return (
      <DndTooltip
        concept="feature"
        key={key}
        label={tr('features', feature.name)}
        featureDescription={featureDescription(feature)}
        hideDescription
        chips={stats.map((stat) => statLabel(stat, t, tr))}
        chipsTitle={t('characterSheet.affects')}
        onOpenChange={(open) =>
          setHoveredFeature((current) => {
            if (open) return { key, stats };
            return current?.key === key ? null : current;
          })
        }
      >
        {item}
      </DndTooltip>
    );
  }

  // How a save or skill total is built from the API's numbers, e.g.
  // "DEX +3 + proficiency ×2 +4 = +7".
  /**
   * Explains how a save or skill total is calculated, e.g. "DEX +3 + proficiency +2 = +5".
   *
   * @param {number} abilityId - Ability the roll uses.
   * @param {boolean} isProficient - Whether the proficiency bonus applies.
   * @param {boolean} hasExpertise - Whether the bonus is doubled.
   * @param {number} total - The final modifier.
   * @returns {string|null} The explanation, or null if the ability isn't found.
   */
  function breakdown(abilityId, isProficient, hasExpertise, total) {
    const ability = (character.abilities ?? []).find((candidate) => candidate.id === abilityId);
    if (!ability) return null;
    const bonus = character.proficiency_bonus ?? 0;
    const parts = [`${abilityAbbreviation(ability.name, language)} ${formatModifier(ability.modifier)}`];
    if (isProficient) {
      parts.push(
        hasExpertise
          ? t('characterSheet.breakdownExpertise', { value: formatModifier(bonus * 2) })
          : t('characterSheet.breakdownProficiency', { value: formatModifier(bonus) }),
      );
    }
    return `${parts.join(' + ')} = ${formatModifier(total)}`;
  }

  // Tooltip footer for a skill: its math, then where its proficiency comes
  // from and whether expertise doubles the bonus (one line each).
  /**
   * Tooltip footer of a skill: its calculation, where the proficiency comes from, and Expertise if any.
   *
   * @param {object} skill - Skill from the character's skill list.
   * @returns {string} The lines, separated by newlines.
   */
  function skillHint(skill) {
    return [
      breakdown(skill.ability_id, skill.is_proficient, skill.expertise, skill.modifier),
      skill.is_proficient && skill.source ? t(SOURCE_HINT_KEYS[skill.source] ?? 'characterSheet.proficiencyFromClass') : null,
      skill.expertise ? t('characterSheet.expertiseHint') : null,
    ]
      .filter(Boolean)
      .join('\n');
  }

  // A spell name with its own hover: level, school and description.
  /**
   * Renders a spell name with its tooltip.
   *
   * @param {object} spell - The spell.
   * @returns {JSX.Element} The spell with its tooltip.
   */
  function renderSpell(spell) {
    return <SpellTooltip spell={spell} className="spell-tip" />;
  }

  // A comma-separated line of hoverable spell names.
  /**
   * Renders spells as a comma-separated list of names with tooltips.
   *
   * @param {object[]} spells - The spells.
   * @returns {JSX.Element[]} The list items.
   */
  function renderSpellList(spells) {
    return spells.map((spell, index) => (
      <span key={spell.id ?? spell.name}>
        {index > 0 && ', '}
        {renderSpell(spell)}
      </span>
    ));
  }

  // One line per spell level ("Level 2: Misty Step, Web"), lowest first.
  /**
   * Renders one line per spell level, lowest level first.
   *
   * @param {object[]} spells - The spells.
   * @returns {JSX.Element[]} One line per level.
   */
  function renderSpellsByLevel(spells) {
    const levels = [...new Set(spells.map((spell) => spell.level ?? 1))].sort((a, b) => a - b);
    return levels.map((level) => (
      <p className="ledger-empty-note" key={level}>
        <strong>{t('characterSheet.spellLevel', { level })}</strong>{' '}
        {renderSpellList(spells.filter((spell) => (spell.level ?? 1) === level))}
      </p>
    ));
  }

  // What the background grants: its skills and fixed tools.
  /**
   * Tooltip sections of the background: the skills and tools it grants.
   *
   * @returns {Array<{title: string, text: string}>} The sections to display.
   */
  function backgroundSections() {
    const background = character.background;
    const sections = [];
    if ((background.skills ?? []).length > 0) {
      sections.push({ title: t('wizard.background.skillsLabel'), text: background.skills.map((name) => tr('skills', name)).join(', ') });
    }
    if ((background.tools ?? []).length > 0) {
      sections.push({ title: t('wizard.background.toolsLabel'), text: background.tools.map((name) => tr('tools', name)).join(', ') });
    }
    return sections;
  }

  /**
   * Translated description of a feature, or the English one if no translation exists.
   *
   * @param {{name: string, description: string}} feature - The feature.
   * @returns {string} The description to show.
   */
  function featureDescription(feature) {
    const translated = tr('featureDescriptions', feature.name);
    return translated === feature.name ? feature.description : translated;
  }

  const spellcasting = character.spellcasting;
  const racialTraits = character.racial_traits ?? { features: [], draconic_ancestry: null, high_elf_cantrip: null };
  const proficiencies = character.proficiencies ?? { armor: [], weapons: [], tools: [], languages: [] };

  return (
    <div className="sheet-doc sample-sheet-doc">
      <div className="sheet-doc-frame">
        {raceArt && <img className="sample-sheet-race-art" src={raceArt} alt="" aria-hidden="true" />}
        <div className="sheet-id-row">
          <div className="sheet-portrait-seal sample-portrait-seal">{initialsOf(character.name || '?')}</div>
          <div className="sheet-id-text">
            <span className="banner banner-gold banner-name">{character.name || t('wizard.review.unnamedHero')}</span>
            <div className="sheet-id-meta">
              {character.race && tr('races', character.race.name)}
              {character.subrace && ` (${tr('subraces', character.subrace.name)})`}{' '}
              {character.class && tr('classes', character.class.name)}
              {character.subclass ? ` · ${tr('subclasses', character.subclass.name)}` : ''}
              {character.background ? ` · ${tr('backgrounds', character.background.name)}` : ''}
              &nbsp;&middot;&nbsp; {t('characterSheet.level', { level: character.level })}
              &nbsp;&middot;&nbsp; {t('characterSheet.hitDie', { hitDie: formatHitDice(character) })}
            </div>
            <div className="sheet-id-tags">
              <DndTooltip concept="proficiency">
                <span className="sd-pill crimson">
                  {t('characterSheet.profBonus', { value: formatModifier(character.proficiency_bonus ?? 0) })}
                </span>
              </DndTooltip>
              {character.saving_throws && (
                <DndTooltip concept="savingThrow">
                  <span className="sd-pill sage">
                    {t('characterSheet.saves', {
                      saves: character.saving_throws
                        .filter((save) => save.is_proficient)
                        .map((save) => abilityAbbreviation(save.ability_name, language))
                        .join('/'),
                    })}
                  </span>
                </DndTooltip>
              )}
            </div>
          </div>
        </div>

        {character.abilities && (
          <div className="ring-row">
            {character.abilities.map((ability) => (
              <DndTooltip
                concept="ability"
                label={ability.name}
                key={ability.id}
                extra={t('characterSheet.abilityBreakdown', { base: ability.base_score, final: ability.final_score })}
              >
                <div className={`ability-ring${highlight(`ability:${ability.name}`)}`}>
                  <div className="abbr">{abilityAbbreviation(ability.name, language)}</div>
                  <div className="score">{ability.final_score}</div>
                  <div className="mod">{formatModifier(ability.modifier)}</div>
                </div>
              </DndTooltip>
            ))}
          </div>
        )}

        {character.hit_points && (
          <HitPoints current={character.hit_points.current} max={character.hit_points.max} highlightClass={highlight('hit_points')} />
        )}

        <div className="vitals-row">
          {character.armor_class && (
            <DndTooltip concept="armor">
              <div className={`seal-ac${highlight('armor_class')}`}>
                <div className="num">{character.armor_class.value}</div>
                <div className="lbl">{t('characterSheet.armor')}</div>
              </div>
            </DndTooltip>
          )}
          <DndTooltip concept="initiative">
            <div className={`scroll-tag${highlight('initiative')}`}>
              <div className="num">{formatModifier(character.initiative ?? 0)}</div>
              <div className="lbl">{t('characterSheet.initiative')}</div>
            </div>
          </DndTooltip>
          <DndTooltip concept="passivePerception">
            <div className={`scroll-tag${highlight('passive_perception')}`}>
              <div className="num">{character.passive_perception ?? 10}</div>
              <div className="lbl">{t('characterSheet.passivePerception')}</div>
            </div>
          </DndTooltip>
        </div>

        {character.race && (
          <div className="sheet-id-tags">
            <DndTooltip concept="speed">
              <span className={`sd-pill${highlight('speed')}`}>{t('characterSheet.speed', { speed: character.race.speed })}</span>
            </DndTooltip>
            <DndTooltip concept="size">
              <span className="sd-pill">{character.race.size}</span>
            </DndTooltip>
            <DndTooltip concept="darkvision">
              <span className={`sd-pill${highlight('darkvision')}`}>
                {character.race.darkvision_range
                  ? t('characterSheet.darkvision', { range: character.race.darkvision_range })
                  : t('characterSheet.noDarkvision')}
              </span>
            </DndTooltip>
          </div>
        )}

        <div className="sheet-lower-grid">
          <div>
            {character.saving_throws && (
              <div className="ledger sage">
                <div className="ledger-title">
                  {t('characterSheet.savingThrows')}
                  <InfoTip concept="savingThrow" />
                </div>
                {character.saving_throws.map((save) => (
                  <DndTooltip
                    concept="savingThrow"
                    key={save.ability_id}
                    label={tr('abilities', save.ability_name)}
                    detailKey={save.ability_name}
                    extra={breakdown(save.ability_id, save.is_proficient, false, save.modifier)}
                  >
                    <div className={`skill-line ${save.is_proficient ? 'prof' : ''}${highlight(`saving_throw:${save.ability_name}`)}`}>
                      <span className="skill-dot" />
                      <span className="sname">{tr('abilities', save.ability_name)}</span>
                      <span className="sval">{formatModifier(save.modifier)}</span>
                    </div>
                  </DndTooltip>
                ))}
              </div>
            )}

            {character.skills && (
              <div className="ledger gold" style={{ marginBottom: 0 }}>
                <div className="ledger-title">
                  {t('characterSheet.skills')}
                  <InfoTip concept="skillProficiency" />
                </div>
                {character.skills.map((skill) => (
                  <DndTooltip
                    concept="skill"
                    key={skill.id}
                    label={tr('skills', skill.name)}
                    detailKey={skill.name}
                    extra={skillHint(skill)}
                  >
                    <div
                      className={`skill-line ${skill.is_proficient ? 'prof' : ''}${highlight(
                        `skill:${skill.name}`,
                        skill.expertise && 'skills:expertise',
                        skill.source === 'race' && 'skills:race',
                      )}`}
                    >
                      <span className="skill-dot" />
                      <span className="sname">
                        {tr('skills', skill.name)}
                        {skill.is_proficient && (
                          <span className="sd-pill sage skill-source-pill"> {t(SOURCE_LABEL_KEYS[skill.source] ?? 'characterSheet.sourceClass')}</span>
                        )}
                        {skill.expertise && <span className="sd-pill crimson skill-source-pill"> {t('characterSheet.expertise')}</span>}
                      </span>
                      <span className="sval">{formatModifier(skill.modifier)}</span>
                    </div>
                  </DndTooltip>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className={`ledger${highlight('proficiencies')}`}>
              <div className="ledger-title">
                {t('characterSheet.proficiencies')}
                <InfoTip concept="proficiencies" />
              </div>
              {proficiencies.armor.length > 0 && (
                <div className="skill-group">
                  <div className="skill-group-label">
                    {t('characterSheet.proficienciesArmor')}
                    <InfoTip concept="armorProficiency" />
                  </div>
                  <p className="ledger-empty-note">{proficiencies.armor.join(', ')}</p>
                </div>
              )}
              {proficiencies.weapons.length > 0 && (
                <div className="skill-group">
                  <div className="skill-group-label">
                    {t('characterSheet.proficienciesWeapons')}
                    <InfoTip concept="weaponProficiency" />
                  </div>
                  <p className="ledger-empty-note">{proficiencies.weapons.map((name) => tr('weapons', name)).join(', ')}</p>
                </div>
              )}
              {proficiencies.tools.length > 0 && (
                <div className="skill-group">
                  <div className="skill-group-label">
                    {t('characterSheet.proficienciesTools')}
                    <InfoTip concept="toolProficiency" />
                  </div>
                  <p className="ledger-empty-note">{proficiencies.tools.map((name) => tr('tools', name)).join(', ')}</p>
                </div>
              )}
              <div className="skill-group">
                <div className="skill-group-label">
                  {t('characterSheet.proficienciesLanguages')}
                  <InfoTip concept="languages" />
                </div>
                <p className="ledger-empty-note">{proficiencies.languages.map((name) => tr('languages', name)).join(', ')}</p>
              </div>
            </div>

            {character.weapons && (
              <div className="ledger">
                <div className="ledger-title">
                  {t('weapon.sectionTitle')}
                  <InfoTip concept="weaponProficiency" />
                </div>
                {character.weapons.length === 0 && <p className="ledger-empty-note">{t('weapon.noneCarried')}</p>}
                {character.weapons.map((weapon) => (
                  <div className={`feature-item sheet-weapon ${weapon.is_proficient ? '' : 'not-proficient'}`} key={weapon.id}>
                    <div className="fname">
                      {tr('weapons', weapon.name)}
                      {weapon.quantity > 1 && ` ${t('weapon.quantitySuffix', { quantity: weapon.quantity })}`}
                      {weapon.equipped && <span className="sd-pill sage skill-source-pill"> {t('weapon.equipped')}</span>}
                      {!weapon.is_proficient && <span className="not-proficient-pill">{t('weapon.notProficient')}</span>}
                    </div>
                    <div className="fdesc">
                      {weapon.damage_dice} {tr('weaponDamageTypes', weapon.damage_type)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {spellcasting && (
              <div className={`ledger${highlight('spellcasting')}`}>
                <div className="ledger-title">
                  {t('characterSheet.spellcasting')}
                  <InfoTip concept="spellcasting" />
                </div>
                <p className="ledger-empty-note">
                  {t('characterSheet.spellcastingAbility', { ability: tr('abilities', spellcasting.ability ?? '') })}
                  <InfoTip concept="spellcastingAbility" />
                </p>
                <div className="sheet-id-tags">
                  <DndTooltip concept="spellSaveDc">
                    <span className="sd-pill">{t('characterSheet.spellSaveDc', { value: spellcasting.save_dc })}</span>
                  </DndTooltip>
                  <DndTooltip concept="spellAttack">
                    <span className="sd-pill">{t('characterSheet.spellAttackBonus', { value: formatModifier(spellcasting.attack_bonus) })}</span>
                  </DndTooltip>
                  {spellcasting.spell_slots.map((slot) => (
                    <DndTooltip concept="spellSlots" key={slot.level}>
                      <span className="sd-pill">{t('characterSheet.spellSlots', { level: slot.level, count: slot.slots })}</span>
                    </DndTooltip>
                  ))}
                  <DndTooltip concept="preparedSpells">
                    <span className="sd-pill">{t('characterSheet.preparedSpellCount', { count: spellcasting.prepared_spell_count })}</span>
                  </DndTooltip>
                </div>
                {spellcasting.cantrips_known.length > 0 && (
                  <div className="skill-group">
                    <div className="skill-group-label">
                      {t('characterSheet.cantripsKnown')}
                      <InfoTip concept="cantrip" />
                    </div>
                    <p className="ledger-empty-note">{renderSpellList(spellcasting.cantrips_known)}</p>
                  </div>
                )}
                {spellcasting.prepared_spells.length > 0 && (
                  <div className="skill-group">
                    <div className="skill-group-label">
                      {t('characterSheet.preparedSpells')}
                      <InfoTip concept="preparedSpells" />
                    </div>
                    <p className="ledger-empty-note">{t('characterSheet.alwaysPreparedNote')}</p>
                    {renderSpellsByLevel(spellcasting.prepared_spells)}
                  </div>
                )}
                {spellcasting.spellbook !== null && spellcasting.spellbook !== undefined && (
                  <div className="skill-group">
                    <div className="skill-group-label">
                      {t('characterSheet.spellbook')}
                      <InfoTip concept="spellbook" />
                    </div>
                    {renderSpellsByLevel(spellcasting.spellbook)}
                  </div>
                )}
              </div>
            )}

            {character.features && (
              <div className="ledger">
                <div className="ledger-title">
                  {t('characterSheet.classFeatures')}
                  <InfoTip concept="feature" />
                </div>
                {character.fighting_style && (
                  <div className="feature-item">
                    <div className="fname">{tr('fightingStyles', character.fighting_style.name)}</div>
                    <div className="fdesc">{character.fighting_style.description}</div>
                  </div>
                )}
                {character.features.map((feature) => renderFeature(feature, `class-${feature.id}`))}
              </div>
            )}

            <div className="ledger sage">
              <div className="ledger-title">
                {t('characterSheet.raceTraits')}
                <InfoTip concept="racialTraits" />
              </div>
              {racialTraits.draconic_ancestry && (
                <div className="feature-item">
                  <div className="fname">
                    {t('characterSheet.draconicAncestry', { name: tr('draconicAncestries', racialTraits.draconic_ancestry.name) })}
                  </div>
                  <div className="fdesc">
                    {t('characterSheet.breathWeapon', {
                      shape: tr('breathShapes', racialTraits.draconic_ancestry.breath_shape),
                      damageType: tr('damageTypes', racialTraits.draconic_ancestry.damage_type),
                      save: abilityAbbreviation(racialTraits.draconic_ancestry.save_ability ?? '', language),
                      dc: racialTraits.draconic_ancestry.save_dc,
                    })}
                  </div>
                  <div className="fdesc">
                    {t('characterSheet.damageResistance', { damageType: tr('damageTypes', racialTraits.draconic_ancestry.damage_type) })}
                  </div>
                </div>
              )}
              {racialTraits.high_elf_cantrip && (
                <div className="feature-item">
                  <div className="fname">{renderSpell(racialTraits.high_elf_cantrip)}</div>
                </div>
              )}
              {racialTraits.features.map((feature) => renderFeature(feature, `race-${feature.id}`))}
            </div>

            {character.background && (
              <div className="ledger" style={{ marginBottom: 0 }}>
                <div className="ledger-title">
                  {t('characterSheet.background')}
                  {/* The "?" carries the wizard card's background hover, minus
                      the feature, which is printed just below. */}
                  <InfoTip concept="background" sections={backgroundSections()} />
                </div>
                <div className="feature-item">
                  <div className="fname">{tr('backgrounds', character.background.name)}</div>
                </div>
                <div className="feature-item">
                  <div className="fname">{t('characterSheet.backgroundFeature')}: {tr('features', character.background.feature_name)}</div>
                  <div className="fdesc">
                    {(() => {
                      const translated = tr('featureDescriptions', character.background.feature_name);
                      return translated === character.background.feature_name
                        ? character.background.feature_description
                        : translated;
                    })()}
                  </div>
                </div>
                {(character.personality_traits || character.ideals || character.bonds || character.flaws) && (
                  <div className="feature-item">
                    {character.personality_traits && <div className="fdesc">{character.personality_traits}</div>}
                    {character.ideals && <div className="fdesc">{character.ideals}</div>}
                    {character.bonds && <div className="fdesc">{character.bonds}</div>}
                    {character.flaws && <div className="fdesc">{character.flaws}</div>}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
