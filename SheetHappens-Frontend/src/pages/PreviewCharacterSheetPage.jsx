// Illustrated example sheet opened from a card on /preview-characters.
// Same visual language as the mock-up's character sheet (sheet-doc /
// ability-ring / ledger classes), extended to cover the fields the actual
// D&D 5E character sheet has — saving throws, a full skill list grouped by
// ability, hit dice, death saves, passive perception, a basic attack, and
// armor/weapon/tool proficiencies — since this page's whole point is to
// sell what a saved hero's sheet will look like.
import { Link, useParams } from 'react-router-dom';
import { useMemo } from 'react';
import {
  ABILITIES,
  SKILLS,
  abilityModifier,
  abilityModifierNumber,
  classOf,
  formatModifier,
  initialsOf,
  raceOf,
} from '../data/dndReference';
import { generateSampleCharacter } from '../data/sampleCharacters';
import { loadSampleTrio } from '../data/sampleCharacterStore';
import { raceImageOf } from '../data/raceImages';
import { useLanguage } from '../context/LanguageContext';
import DndTooltip from '../components/character/DndTooltip';

/**
 * Public example sheet (/preview-characters/:id) of a sample character.
 * If the character isn't in the saved trio (e.g. a new tab), a random one is generated.
 *
 * @returns {JSX.Element} The sample character sheet.
 */
export default function PreviewCharacterSheetPage() {
  const { id } = useParams();
  const { t } = useLanguage();

  const character = useMemo(() => {
    const trio = loadSampleTrio() || [];
    return trio.find((c) => c.id === id) || generateSampleCharacter(0);
  }, [id]);

  const race = raceOf(character.raceId);
  const klass = classOf(character.classId);
  const profBonus = 2 + Math.floor((character.level - 1) / 4);

  const wisMod = abilityModifierNumber(character.scores.WIS);
  const passivePerception = 10 + wisMod + (character.skills.includes('Perception') ? profBonus : 0);

  const weapon = klass.weapon;
  const weaponAbilityScore = weapon.finesse
    ? Math.max(character.scores.STR, character.scores.DEX)
    : character.scores[weapon.ability];
  const weaponAtkBonus = profBonus + abilityModifierNumber(weaponAbilityScore);

  return (
    <div className="sample-sheet-page">
      <div className="page-head">
        <div>
          <span className="pill pill-crimson sample-badge">{t('previewCharacterSheet.sampleBadge')}</span>
          <h1>{character.name}</h1>
          <p>{t('previewCharacterSheet.subtitle')}</p>
        </div>
        <div className="page-head-actions">
          <Link to="/preview-characters" className="btn btn-ghost">
            &larr; {t('previewCharacterSheet.backToSamples')}
          </Link>
          <Link to="/signup" className="btn btn-primary">
            {t('previewCharacterSheet.createYourOwn')}
          </Link>
        </div>
      </div>

      <div className="sample-sheet-glow">
        <div className="sheet-doc sample-sheet-doc">
          <div className="sheet-doc-frame">
            <img
              className="sample-sheet-race-art"
              src={raceImageOf(character.raceId)}
              alt=""
              aria-hidden="true"
            />

            <div className="sheet-id-row">
              <div className="sheet-portrait-seal sample-portrait-seal">{initialsOf(character.name)}</div>
              <div className="sheet-id-text">
                <span className="banner banner-gold banner-name">{character.name}</span>
                <div className="sheet-id-meta">
                  {race.name} {klass.name} &nbsp;&middot;&nbsp; {character.background} &nbsp;&middot;&nbsp;{' '}
                  {t('previewCharacterSheet.level', { level: character.level })} &nbsp;&middot;&nbsp;{' '}
                  {t('previewCharacterSheet.hitDie', { die: klass.hitDie })}
                </div>
                <div className="sheet-id-tags">
                  <span className="sd-pill crimson">{t('previewCharacterSheet.profBonus', { bonus: profBonus })}</span>
                  <span className="sd-pill sage">{t('previewCharacterSheet.saves', { saves: klass.saves.join('/') })}</span>
                  <span className="sd-pill">{t('previewCharacterSheet.speedFt', { speed: race.speed })}</span>
                  <span className="sd-pill">{t('previewCharacterSheet.passivePerception', { value: passivePerception })}</span>
                </div>
              </div>
            </div>

            <div className="sheet-vitals-wrap">
              <div className="vitals-mini-row">
                <div className="scroll-tag">
                  <div className="num">
                    {character.level - character.hitDiceSpent}/{character.level}
                  </div>
                  <div className="lbl">{t('previewCharacterSheet.hitDiceLabel', { die: klass.hitDie })}</div>
                </div>
                <div className="death-save-tag">
                  <div className="death-save-line">
                    <span className="death-save-caption">{t('previewCharacterSheet.successes')}</span>
                    <span className="death-pip-row">
                      {[0, 1, 2].map((i) => (
                        <i key={i} className={`death-pip success ${i < character.deathSaves.successes ? 'filled' : ''}`} />
                      ))}
                    </span>
                  </div>
                  <div className="death-save-line">
                    <span className="death-save-caption">{t('previewCharacterSheet.failures')}</span>
                    <span className="death-pip-row">
                      {[0, 1, 2].map((i) => (
                        <i key={i} className={`death-pip failure ${i < character.deathSaves.failures ? 'filled' : ''}`} />
                      ))}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="ring-row">
              {ABILITIES.map((ability) => (
                <DndTooltip concept="ability" label={ability.name} key={ability.id}>
                <div className="ability-ring">
                  <div className="abbr">{ability.id}</div>
                  <div className="score">{character.scores[ability.id]}</div>
                  <div className="mod">{abilityModifier(character.scores[ability.id])}</div>
                </div>
                </DndTooltip>
              ))}
            </div>

            <div className="vitals-row">
              <DndTooltip concept="armor">
              <div className="seal-ac">
                <div className="num">{character.ac}</div>
                <div className="lbl">{t('previewCharacterSheet.armor')}</div>
              </div>
              </DndTooltip>
              <DndTooltip concept="initiative">
              <div className="scroll-tag">
                <div className="num">
                  {character.initiative >= 0 ? '+' : ''}
                  {character.initiative}
                </div>
                <div className="lbl">{t('previewCharacterSheet.initiative')}</div>
              </div>
              </DndTooltip>
              <div className="scroll-tag">
                <div className="num">{character.speed}</div>
                <div className="lbl">{t('previewCharacterSheet.speed')}</div>
              </div>
              <div className="scroll-tag">
                <div className="num">{race.speed >= 30 ? 'M' : 'S'}</div>
                <div className="lbl">{t('previewCharacterSheet.size')}</div>
              </div>
            </div>

            <div className="sheet-lower-grid">
              <div>
                <div className="ledger sage">
                  <div className="ledger-title">{t('previewCharacterSheet.savingThrows')}</div>
                  {ABILITIES.map((ability) => {
                    const prof = klass.saves.includes(ability.id);
                    const bonus = abilityModifierNumber(character.scores[ability.id]) + (prof ? profBonus : 0);
                    return (
                      <DndTooltip concept="savingThrow" key={ability.id} label={ability.name} detailKey={ability.name} extra={prof ? t('characterSheet.proficiencyHint') : null}>
                      <div className={`skill-line ${prof ? 'prof' : ''}`}>
                        <span className="skill-dot" />
                        <span className="sname">{ability.name}</span>
                        <span className="sval">{formatModifier(bonus)}</span>
                      </div>
                      </DndTooltip>
                    );
                  })}
                </div>

                <div className="ledger gold" style={{ marginBottom: 0 }}>
                  <div className="ledger-title">{t('previewCharacterSheet.skills')}</div>
                  {ABILITIES.filter((ability) => SKILLS.some((s) => s.ability === ability.id)).map((ability) => {
                    const abilitySkills = SKILLS.filter((s) => s.ability === ability.id);
                    return (
                      <div key={ability.id} className="skill-group">
                        <div className="skill-group-label">{ability.name}</div>
                        {abilitySkills.map((skill) => {
                          const prof = character.skills.includes(skill.name);
                          const bonus = abilityModifierNumber(character.scores[ability.id]) + (prof ? profBonus : 0);
                          return (
                            <DndTooltip concept="skill" key={skill.name} label={skill.name} detailKey={skill.name} extra={prof ? t('characterSheet.proficiencyHint') : null}>
                            <div className={`skill-line ${prof ? 'prof' : ''}`}>
                              <span className="skill-dot" />
                              <span className="sname">{skill.name}</span>
                              <span className="sval">{formatModifier(bonus)}</span>
                            </div>
                            </DndTooltip>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="ledger">
                  <div className="ledger-title">{t('previewCharacterSheet.combat')}</div>
                  <table className="combat-table">
                    <thead>
                      <tr>
                        <th>{t('previewCharacterSheet.weaponHeader')}</th>
                        <th>{t('previewCharacterSheet.atkHeader')}</th>
                        <th>{t('previewCharacterSheet.damageHeader')}</th>
                        <th>{t('previewCharacterSheet.notesHeader')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{weapon.name}</td>
                        <td>{formatModifier(weaponAtkBonus)}</td>
                        <td>
                          {weapon.damage} {weapon.type}
                        </td>
                        <td>{weapon.finesse ? t('previewCharacterSheet.finesse') : '—'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="ledger">
                  <div className="ledger-title">{t('previewCharacterSheet.classFeatures')}</div>
                  {klass.features.map((f) => (
                    <div className="feature-item" key={f.n}>
                      <div className="fname">{f.n}</div>
                      <div className="fdesc">{f.d}</div>
                    </div>
                  ))}
                </div>

                <div className="ledger sage">
                  <div className="ledger-title">{t('previewCharacterSheet.speciesTraits')}</div>
                  {race.traits.map((trait) => (
                    <div className="feature-item" key={trait}>
                      <div className="fname">{trait}</div>
                      <div className="fdesc">{t('previewCharacterSheet.racialTraitNote', { race: race.name })}</div>
                    </div>
                  ))}
                </div>

                <div className="ledger">
                  <div className="ledger-title">{t('previewCharacterSheet.feats')}</div>
                  <p className="ledger-empty-note">{t('previewCharacterSheet.noFeatsNote')}</p>
                </div>

                <div className="ledger gold" style={{ marginBottom: 0 }}>
                  <div className="ledger-title">{t('previewCharacterSheet.equipmentAndProficiencies')}</div>
                  <div className="armor-training-row">
                    {['light', 'medium', 'heavy', 'shields'].map((kind) => (
                      <span
                        key={kind}
                        className={`armor-chip ${klass.armorTraining[kind] ? 'trained' : ''}`}
                      >
                        {t(`previewCharacterSheet.armor${kind[0].toUpperCase()}${kind.slice(1)}`)}
                      </span>
                    ))}
                  </div>
                  <p className="equip-prof-line">
                    <b>{t('previewCharacterSheet.weaponsLabel')}</b> {klass.weaponProficiencies}
                  </p>
                  <p className="equip-prof-line">
                    <b>{t('previewCharacterSheet.toolsLabel')}</b> {klass.toolProficiencies || t('previewCharacterSheet.none')}
                  </p>
                  {character.inventory.map((item) => (
                    <div className="inv-item" key={item.n}>
                      <span className="iname">{item.n}</span>
                      <span className="iqty">{item.q}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
