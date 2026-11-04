// Public "sample characters" hype page linked from the landing page's
// "View sample characters" button. Not gated behind auth and not real API
// data (see src/data/sampleCharacters.js) — three randomly rolled heroes,
// shown Pokémon-select-style: the centered card is "selected", side cards
// slide themselves to center on click, and confirming the centered card
// opens an illustrated example sheet for it.
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { classOf, initialsOf, raceOf } from '../data/dndReference';
import { generateSampleTrio, portraitGradient } from '../data/sampleCharacters';
import { saveSampleTrio } from '../data/sampleCharacterStore';
import { raceImageOf } from '../data/raceImages';
import { useLanguage } from '../context/LanguageContext';

// Each card's position/scale/tilt is expressed as CSS custom properties
// (see .preview-card in src/styles/preview.css) rather than a full inline
// transform, so switching `selected` changes a handful of numbers and the
// browser tweens the resulting `transform` smoothly — a real slide across
// the carousel instead of an instant re-layout.
const SLOT_STYLE = {
  center: { x: 0, y: -16, scale: 1.08, rotate: 0 },
  left: { x: -250, y: 8, scale: 0.86, rotate: -6 },
  right: { x: 250, y: 8, scale: 0.86, rotate: 6 },
};

/**
 * Public carousel (/preview-characters) of three random sample characters.
 * Clicking a side card centres it; clicking the centred card opens its example sheet.
 *
 * @returns {JSX.Element} The sample characters page.
 */
export default function PreviewCharactersPage() {
  const { t } = useLanguage();
  const [trio, setTrio] = useState(() => generateSampleTrio());
  const [selected, setSelected] = useState(1);
  const navigate = useNavigate();

  /**
   * Carousel position of a card, relative to the selected one.
   *
   * @param {number} i - Card index.
   * @returns {string} "center", "left" or "right".
   */
  const slotFor = (i) => {
    const relative = (i - selected + 3) % 3;
    if (relative === 0) return 'center';
    return relative === 1 ? 'right' : 'left';
  };

  /**
   * Moves the selection to the next or previous card, wrapping around.
   *
   * @param {number} delta - +1 or -1.
   * @returns {void}
   */
  const step = (delta) => setSelected((prev) => (prev + delta + 3) % 3);

  /**
   * Opens the sheet of the centred card, or centres a side card.
   *
   * @param {number} i - Card index.
   * @param {string} slot - The card's current position.
   * @returns {void}
   */
  const handleCardClick = (i, slot) => {
    if (slot === 'center') {
      const character = trio[i];
      saveSampleTrio(trio);
      navigate(`/preview-characters/${character.id}`);
    } else {
      setSelected(i);
    }
  };

  /**
   * Generates three new sample characters and selects the middle one.
   *
   * @returns {void}
   */
  const reroll = () => {
    setTrio(generateSampleTrio());
    setSelected(1);
  };

  return (
    <div className="preview-page">
      <div className="page-head">
        <div>
          <h1>{t('previewCharacters.title')}</h1>
          <p>{t('previewCharacters.subtitle')}</p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="btn btn-ghost" onClick={reroll}>
            {t('previewCharacters.reroll')}
          </button>
        </div>
      </div>

      <div className="preview-carousel">
        <button
          type="button"
          className="preview-arrow preview-arrow-left"
          onClick={() => step(-1)}
          aria-label={t('previewCharacters.showPrevious')}
        >
          &#8249;
        </button>

        <div className="preview-carousel-track">
          {trio.map((character, i) => {
            const slot = slotFor(i);
            const race = raceOf(character.raceId);
            const klass = classOf(character.classId);
            const { x, y, scale, rotate } = SLOT_STYLE[slot];
            // CSS can't negate a min()/max() call with a bare unary minus
            // ("-min(...)" is invalid and gets the whole transform
            // dropped), so --slot-x always stays a positive magnitude and
            // a separate --slot-dir (-1/0/1) carries the sign — the min()
            // itself keeps side cards from sliding off past the clipped
            // carousel on narrow viewports, recalculating on resize.
            const slotDir = x === 0 ? 0 : x < 0 ? -1 : 1;
            const slotX = x === 0 ? '0px' : `min(${Math.abs(x)}px, 42vw)`;

            return (
              <button
                type="button"
                key={character.id}
                className={`preview-card preview-card-${slot}`}
                style={{
                  '--slot-x': slotX,
                  '--slot-dir': slotDir,
                  '--slot-y': `${y}px`,
                  '--slot-scale': scale,
                  '--slot-rotate': `${rotate}deg`,
                  zIndex: slot === 'center' ? 3 : 2,
                }}
                onClick={() => handleCardClick(i, slot)}
              >
                <img className="preview-card-art-bg" src={raceImageOf(race.id)} alt="" aria-hidden="true" />
                <div className="preview-card-scrim" />
                <div className="preview-card-sigil">{race.sigil}</div>

                <div className="preview-card-body">
                  <div className="preview-card-portrait" style={{ background: portraitGradient(i) }}>
                    {initialsOf(character.name)}
                  </div>
                  <div className="preview-card-name">{character.name}</div>
                  <div className="preview-card-meta">
                    {race.name} {klass.name}
                  </div>
                  <div className="preview-card-pills">
                    <span className="pill pill-gold">{t('previewCharacters.level', { level: character.level })}</span>
                    <span className="pill">{t('previewCharacters.armorClass', { ac: character.ac })}</span>
                  </div>
                  {slot === 'center' && <div className="preview-card-cta">{t('previewCharacters.openSheet')}</div>}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="preview-arrow preview-arrow-right"
          onClick={() => step(1)}
          aria-label={t('previewCharacters.showNext')}
        >
          &#8250;
        </button>
      </div>

      <p className="preview-hint">{t('previewCharacters.hint')}</p>
    </div>
  );
}
