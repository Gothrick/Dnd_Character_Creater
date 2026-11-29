// The Sheet Happens seal: a twenty-sided die drawn as a cut gem inside a
// double ring, with four small studs at the compass points. Stroked with
// the theme's brushed-metal tokens so it reads as engraved silver on the
// dark palette and as iron on the light one. Original artwork.
import { useId } from 'react';

/**
 * Engraved d20 emblem.
 *
 * @param {object} props
 * @param {number} [props.size=40] - Rendered width and height in pixels.
 * @param {string} [props.className] - Extra class names.
 * @returns {JSX.Element} A decorative SVG (hidden from assistive tech).
 */
export default function Emblem({ size = 40, className = '' }) {
  const gradientId = `emblem-metal-${useId().replace(/:/g, '')}`;
  const stroke = `url(#${gradientId})`;

  return (
    <svg
      className={`emblem ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--gold-bright)" />
          <stop offset="0.5" stopColor="var(--gold)" />
          <stop offset="1" stopColor="var(--gold-dim)" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke={stroke} strokeWidth="2" />
      <circle cx="50" cy="50" r="41" stroke={stroke} strokeWidth="0.75" opacity="0.7" />
      <g fill={stroke}>
        <path d="M50 1.5 53 4.5 50 7.5 47 4.5Z" />
        <path d="M50 92.5 53 95.5 50 98.5 47 95.5Z" />
        <path d="M1.5 50 4.5 47 7.5 50 4.5 53Z" />
        <path d="M92.5 50 95.5 47 98.5 50 95.5 53Z" />
      </g>
      <g stroke={stroke} strokeWidth="2.25" strokeLinejoin="round">
        <path d="M50 18 77.7 34v32L50 82 22.3 66V34Z" />
        <path d="M50 33 64.7 58.5H35.3Z" />
      </g>
      <g stroke={stroke} strokeWidth="1.25" strokeLinejoin="round" opacity="0.85">
        <path d="M50 18v15M22.3 34 50 33l27.7 1" />
        <path d="M22.3 34l13 24.5M77.7 34l-13 24.5" />
        <path d="M22.3 66l13-7.5M77.7 66l-13-7.5M35.3 58.5 50 82l14.7-23.5" />
      </g>
    </svg>
  );
}
