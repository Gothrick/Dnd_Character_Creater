// Small round "?" icon that explains a D&D concept on hover or keyboard
// focus (via DndTooltip), for headings and labels where wrapping the whole
// text in a tooltip would be awkward or would nest inside another control.
import DndTooltip from './DndTooltip';

/**
 * @param {object} props
 * @param {string} props.concept - a DndTooltip concept key.
 * @param {{ title: string, text: string }[]} [props.sections] - titled
 *   details after the explanation (e.g. what a background grants).
 */
export default function InfoTip({ concept, sections }) {
  return (
    <DndTooltip concept={concept} className="info-tip" sections={sections}>
      <span className="info-tip-icon" aria-hidden="true">
        ?
      </span>
    </DndTooltip>
  );
}
