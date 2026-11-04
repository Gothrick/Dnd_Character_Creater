// Race illustrations dropped into src/assets/images/ — used as the faded
// background art on sample character cards/sheets and as decorative
// flanking art on the samples pages. Filenames don't consistently match
// the race ids from dndReference.js (no hyphens, "halfelf"/"halforc"), so
// this mapping is explicit rather than derived.
import human from '../assets/images/dnd_human.png';
import elf from '../assets/images/dnd_elf.png';
import dwarf from '../assets/images/dnd_dwarf.png';
import halfling from '../assets/images/dnd_halfling.png';
import dragonborn from '../assets/images/dnd_dragonborn.png';
import gnome from '../assets/images/dnd_gnome.png';
import halfElf from '../assets/images/dnd_halfelf.png';
import halfOrc from '../assets/images/dnd_halforc.png';
import tiefling from '../assets/images/dnd_tiefling.png';

/**
 * Race illustration URLs, keyed by race id.
 *
 * @type {Object<string, string>}
 */
export const RACE_IMAGES = {
  human,
  elf,
  dwarf,
  halfling,
  dragonborn,
  gnome,
  'half-elf': halfElf,
  'half-orc': halfOrc,
  tiefling,
};

/**
 * Gets the illustration of a race.
 *
 * @param {string} raceId - Race id, e.g. "half-elf".
 * @returns {string|null} The image URL, or null if the race has none.
 */
export function raceImageOf(raceId) {
  return RACE_IMAGES[raceId] ?? null;
}
