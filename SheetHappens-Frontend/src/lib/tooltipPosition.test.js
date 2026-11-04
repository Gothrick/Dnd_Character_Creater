import { describe, expect, it } from 'vitest';
import { tooltipPosition } from './tooltipPosition';

const DESKTOP = { width: 1200, height: 900 };

// An anchor box as getBoundingClientRect() would report it.
function box(left, top, width = 40, height = 20) {
  return { left, top, width, height, right: left + width, bottom: top + height };
}

describe('tooltipPosition', () => {
  it('centers a 320px tooltip above an anchor that has room', () => {
    // Anchor center (500, 410); 100px tall tooltip: top = 400 - 12 - 100.
    expect(tooltipPosition(box(480, 400), DESKTOP, 100)).toEqual({
      placement: 'top',
      left: 340,
      top: 288,
      width: 320,
      arrowX: 160,
      arrowY: 100 - 18,
    });
  });

  it('keeps the tooltip 16px inside the left and right edges, arrow still on the anchor', () => {
    // Centered left would be -120 → 16; anchor center 40 → arrow 24.
    expect(tooltipPosition(box(20, 400), DESKTOP, 100)).toMatchObject({ left: 16, arrowX: 24 });
    // Max left = 1200 - 16 - 320 = 864.
    expect(tooltipPosition(box(1180, 400), DESKTOP, 100).left).toBe(864);
  });

  it('keeps the arrow off the rounded corners for an anchor at the very edge', () => {
    // Anchor center 2 → 2 - 16 = -14, raised to 18.
    expect(tooltipPosition(box(0, 400, 4), DESKTOP, 100).arrowX).toBe(18);
    // Anchor center 1198 → 1198 - 864 = 334, lowered to 320 - 18 = 302.
    expect(tooltipPosition(box(1196, 400, 4), DESKTOP, 100).arrowX).toBe(302);
  });

  it('opens below when a tall tooltip does not fit above', () => {
    // Room above: 150 - 12 - 16 = 122 < 200, room below is plenty.
    expect(tooltipPosition(box(480, 150), DESKTOP, 200)).toMatchObject({ placement: 'bottom', top: 170 + 12 });
  });

  it('opens to the side when neither above nor below has room', () => {
    // 500px tall tooltip, anchor in the middle of a 900px window: above has
    // 400 - 28 = 372, below 900 - 420 - 28 = 452; right has room.
    const right = tooltipPosition(box(100, 400), DESKTOP, 500);
    expect(right).toMatchObject({ placement: 'right', left: 140 + 12 });
    // Vertically centered on the anchor (410 - 250 = 160); arrow at 410 - 160.
    expect(right).toMatchObject({ top: 160, arrowY: 250 });

    // Anchor at the right edge: no room right, room left.
    expect(tooltipPosition(box(1100, 400), DESKTOP, 500)).toMatchObject({ placement: 'left', left: 1100 - 12 - 320 });
  });

  it('keeps a side tooltip inside the window vertically', () => {
    // 600px-tall window, 550px tooltip: above has no room, below has
    // 600 - 40 - 28 = 532 < 550, so it goes right; centered top would be
    // 30 - 275 = -245 → 16.
    expect(tooltipPosition(box(100, 20), { width: 1200, height: 600 }, 550)).toMatchObject({ placement: 'right', top: 16 });
  });

  it('falls back to the roomier of above/below, slid inside the window, when nothing fits', () => {
    // Phone: 390 wide, sides have no room for 320px; 800px tall tooltip.
    const phone = { width: 390, height: 700 };
    const result = tooltipPosition(box(100, 500), phone, 800);
    expect(result.placement).toBe('top');
    // Wanted top 500 - 12 - 800 < 16 → 16.
    expect(result.top).toBe(16);
  });

  it('shrinks to the window width minus both margins on a small phone', () => {
    // 300 - 2 × 16 = 268.
    expect(tooltipPosition(box(100, 400), { width: 300, height: 700 }, 80)).toMatchObject({ width: 268, left: 16 });
  });

  it('treats the sticky top bar as the top of the window', () => {
    // 62px top bar: room above 150 - 12 - (62 + 16) = 72 < 100 → below.
    const withTopBar = { ...DESKTOP, top: 62 };
    expect(tooltipPosition(box(480, 150), withTopBar, 100).placement).toBe('bottom');
    // Same anchor without a top bar: 150 - 28 = 122 ≥ 100 → above.
    expect(tooltipPosition(box(480, 150), DESKTOP, 100).placement).toBe('top');
    // A side tooltip is never pushed under the bar: min top 62 + 16.
    expect(tooltipPosition(box(100, 70), { width: 1200, height: 600, top: 62 }, 550)).toMatchObject({ placement: 'right', top: 78 });
  });
});
