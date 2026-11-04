// Reusable weapon-loadout editor: pick which weapons a character carries,
// how many, and which are equipped. Fully controlled, and deliberately kept
// independent of the creation wizard (see WeaponsStep, its thin wizard-step
// wrapper) so it can be dropped into a future edit-character page next
// sprint without change — `selectedWeapons`/`onChange` already use the exact
// `{ id, quantity, equipped }` shape StoreCharacterRequest/
// UpdateCharacterRequest and CharacterResource.weapons agree on.
import { useLanguage } from '../../context/LanguageContext';
import { groupWeaponsByCategory } from '../../lib/weaponRules';
import DndTooltip from './DndTooltip';

/**
 * @param {object} props
 * @param {Array<{id: number, name: string, category: string, damage_dice: string, damage_type: string}>} props.weapons
 *   Full reference list, e.g. from GET /references/weapons.
 * @param {Array<{id: number, quantity: number, equipped: boolean}>} props.selectedWeapons
 *   Weapons currently carried by the character being built/edited.
 * @param {(next: Array<{id: number, quantity: number, equipped: boolean}>) => void} props.onChange
 * @param {number[]} [props.proficientWeaponIds]
 *   Ids of the weapons the character is proficient with (class + racial
 *   training, from the reference data). When given, every other weapon is
 *   flagged "Not proficient" in red — still selectable, since the PHB allows
 *   it, just without the proficiency bonus. Omit it to show no flags.
 */
export default function WeaponSelector({ weapons, selectedWeapons, onChange, proficientWeaponIds }) {
  const { language, t, tr } = useLanguage();
  const selectedById = new Map(selectedWeapons.map((entry) => [entry.id, entry]));
  const groups = groupWeaponsByCategory(weapons, language);

  /**
   * Adds a weapon to the loadout (quantity 1, not equipped), or removes it.
   *
   * @param {number} weaponId - Weapon to toggle.
   * @returns {void}
   */
  function toggleCarry(weaponId) {
    if (selectedById.has(weaponId)) {
      onChange(selectedWeapons.filter((entry) => entry.id !== weaponId));
    } else {
      onChange([...selectedWeapons, { id: weaponId, quantity: 1, equipped: false }]);
    }
  }

  /**
   * Changes fields of a carried weapon.
   *
   * @param {number} weaponId - The carried weapon.
   * @param {object} patch - Fields to change (quantity, equipped).
   * @returns {void}
   */
  function updateEntry(weaponId, patch) {
    onChange(selectedWeapons.map((entry) => (entry.id === weaponId ? { ...entry, ...patch } : entry)));
  }

  /**
   * Changes how many of a carried weapon there are, never below 1.
   *
   * @param {number} weaponId - The carried weapon.
   * @param {number} delta - +1 or -1.
   * @returns {void}
   */
  function adjustQuantity(weaponId, delta) {
    const entry = selectedById.get(weaponId);
    if (!entry) return;
    updateEntry(weaponId, { quantity: Math.max(1, entry.quantity + delta) });
  }

  return (
    <div className="weapon-select-list">
      {groups.map((group) => (
        <div key={group.category}>
          <div className="weapon-category-label">{group.label}</div>
          {group.weapons.map((weapon) => {
            const entry = selectedById.get(weapon.id);
            const carried = entry !== undefined;
            const notProficient = proficientWeaponIds !== undefined && !proficientWeaponIds.includes(weapon.id);
            const weaponName = tr('weapons', weapon.name);
            return (
              <div className={`weapon-row ${carried ? 'carried' : ''} ${notProficient ? 'not-proficient' : ''}`} key={weapon.id}>
                <DndTooltip concept="weapon" label={weaponName}>
                <button type="button" className="weapon-carry-btn" onClick={() => toggleCarry(weapon.id)} aria-pressed={carried}>
                  <span className="box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </span>
                  <span className="weapon-name-block">
                    <span className="weapon-name">{weaponName}</span>
                    <span className="weapon-meta">
                      {weapon.damage_dice} {tr('weaponDamageTypes', weapon.damage_type)}
                      {notProficient && <span className="not-proficient-pill">{t('weapon.notProficient')}</span>}
                    </span>
                  </span>
                </button>
                </DndTooltip>

                {carried && (
                  <div className="weapon-row-controls">
                    <div className="stepper-ctrl">
                      <button
                        type="button"
                        onClick={() => adjustQuantity(weapon.id, -1)}
                        disabled={entry.quantity <= 1}
                        aria-label={t('weapon.decreaseQuantity', { name: weaponName })}
                      >
                        &minus;
                      </button>
                      <span className="val">{entry.quantity}</span>
                      <button
                        type="button"
                        onClick={() => adjustQuantity(weapon.id, 1)}
                        aria-label={t('weapon.increaseQuantity', { name: weaponName })}
                      >
                        +
                      </button>
                    </div>
                    <label className="weapon-equip-toggle">
                      <input
                        type="checkbox"
                        checked={entry.equipped}
                        onChange={(event) => updateEntry(weapon.id, { equipped: event.target.checked })}
                      />
                      {t('weapon.equipped')}
                    </label>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
