// Tooltip placement, in px. The tooltip is positioned `fixed` from its
// anchor's on-screen box when it opens, so containers with
// overflow:hidden (the sheet frame crops its race art) can't clip it. It
// goes on the first side of the anchor with room for its measured size —
// above, below, right, then left — and when none has room, on the roomier
// of above/below, slid back inside the window. It always stays
// TOOLTIP_EDGE px inside the usable window: below `viewport.top` (the
// sticky top bar's bottom edge, which covers anything under it).
const TOOLTIP_WIDTH = 320;
const TOOLTIP_EDGE = 16;
const TOOLTIP_GAP = 12;
// The arrow never sits closer than this to the tooltip's rounded corners.
const ARROW_INSET = 18;

/**
 * Keeps a value between a minimum and a maximum. If max is below min, min wins.
 *
 * @param {number} value - The value to clamp.
 * @param {number} min - Lower bound.
 * @param {number} max - Upper bound.
 * @returns {number} The clamped value.
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

/**
 * Where to put a tooltip next to its anchor.
 * @param {{ top: number, bottom: number, left: number, right: number, width: number, height: number }} rect
 *   the anchor's bounding box.
 * @param {{ width: number, height: number, top?: number }} viewport - the
 *   window's size, and where its usable area starts (default 0).
 * @param {number} tooltipHeight - the tooltip's rendered height.
 * @returns {{ placement: 'top'|'bottom'|'right'|'left', left: number, top: number, width: number, arrowX: number, arrowY: number }}
 *   `arrowX`/`arrowY` locate the arrow from the tooltip's left/top edge,
 *   pointing at the anchor's center even when the tooltip was slid over.
 */
export function tooltipPosition(rect, viewport, tooltipHeight) {
  const width = Math.min(TOOLTIP_WIDTH, viewport.width - 2 * TOOLTIP_EDGE);
  const height = tooltipHeight;
  const anchorX = rect.left + rect.width / 2;
  const anchorY = rect.top + rect.height / 2;

  const minTop = (viewport.top ?? 0) + TOOLTIP_EDGE;
  const room = {
    top: rect.top - TOOLTIP_GAP - minTop,
    bottom: viewport.height - rect.bottom - TOOLTIP_GAP - TOOLTIP_EDGE,
    right: viewport.width - rect.right - TOOLTIP_GAP - TOOLTIP_EDGE,
    left: rect.left - TOOLTIP_GAP - TOOLTIP_EDGE,
  };
  let placement;
  if (height <= room.top) placement = 'top';
  else if (height <= room.bottom) placement = 'bottom';
  else if (width <= room.right) placement = 'right';
  else if (width <= room.left) placement = 'left';
  else placement = room.top >= room.bottom ? 'top' : 'bottom';

  const maxLeft = viewport.width - TOOLTIP_EDGE - width;
  const maxTop = viewport.height - TOOLTIP_EDGE - height;
  let left;
  let top;
  if (placement === 'top' || placement === 'bottom') {
    left = clamp(anchorX - width / 2, TOOLTIP_EDGE, maxLeft);
    top = placement === 'top' ? rect.top - TOOLTIP_GAP - height : rect.bottom + TOOLTIP_GAP;
    top = clamp(top, minTop, maxTop);
  } else {
    left = placement === 'right' ? rect.right + TOOLTIP_GAP : rect.left - TOOLTIP_GAP - width;
    top = clamp(anchorY - height / 2, minTop, maxTop);
  }

  return {
    placement,
    left,
    top,
    width,
    arrowX: clamp(anchorX - left, ARROW_INSET, width - ARROW_INSET),
    arrowY: clamp(anchorY - top, ARROW_INSET, height - ARROW_INSET),
  };
}
